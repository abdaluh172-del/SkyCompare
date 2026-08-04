import { Module, Injectable, Controller, Post, Body, UseGuards, Logger } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { IsString } from 'class-validator';
import Anthropic from '@anthropic-ai/sdk';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { FlightsService } from '../flights/flights.service';
import { FlightsModule } from '../flights/flights.module';

class AskDto {
  @IsString() message: string;
}

// Travel assistant. Understands natural language like:
// "أريد السفر من الرياض إلى لندن لمدة أسبوع وميزانيتي 3500 ريال"
// and can call the flight search as a tool to ground recommendations.
@Injectable()
export class AiAssistantService {
  private readonly logger = new Logger('AiAssistant');
  private client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  private model = process.env.AI_MODEL || 'claude-sonnet-4-6';

  constructor(private flights: FlightsService) {}

  private readonly tools: Anthropic.Tool[] = [
    {
      name: 'search_flights',
      description: 'Search flights between two airports. Returns offers sorted cheapest first.',
      input_schema: {
        type: 'object',
        properties: {
          originIata: { type: 'string', description: '3-letter IATA of origin, e.g. RUH' },
          destinationIata: { type: 'string', description: '3-letter IATA of destination, e.g. LON' },
          departDate: { type: 'string', description: 'YYYY-MM-DD' },
          returnDate: { type: 'string', description: 'YYYY-MM-DD (optional)' },
          passengers: { type: 'number' },
          cabinClass: { type: 'string', enum: ['ECONOMY', 'PREMIUM_ECONOMY', 'BUSINESS', 'FIRST'] },
        },
        required: ['originIata', 'destinationIata', 'departDate'],
      },
    },
  ];

  async ask(message: string, locale = 'ar') {
    const system = `You are a helpful travel assistant for a flight-search platform.
Reply in ${locale === 'ar' ? 'Arabic' : 'English'}. Use the search_flights tool
whenever the user asks about routes, prices, or budgets. Recommend the best
options considering budget, duration and stops, and suggest good times to book.`;

    const messages: Anthropic.MessageParam[] = [{ role: 'user', content: message }];

    // Agentic loop: allow the model to call the flight tool, then answer.
    for (let step = 0; step < 4; step++) {
      const response = await this.client.messages.create({
        model: this.model,
        max_tokens: 1024,
        system,
        tools: this.tools,
        messages,
      });

      const toolUses = response.content.filter((b) => b.type === 'tool_use') as any[];
      if (toolUses.length === 0) {
        const text = response.content.filter((b) => b.type === 'text').map((b: any) => b.text).join('\n');
        return { reply: text };
      }

      messages.push({ role: 'assistant', content: response.content });
      const toolResults: Anthropic.ToolResultBlockParam[] = [];
      for (const tu of toolUses) {
        let result: any;
        try {
          result = await this.flights.search({ ...tu.input, sort: 'cheapest' });
          result = { count: result.count, currency: result.currency, top: result.results.slice(0, 5) };
        } catch (e) {
          result = { error: String(e) };
        }
        toolResults.push({ type: 'tool_result', tool_use_id: tu.id, content: JSON.stringify(result) });
      }
      messages.push({ role: 'user', content: toolResults as any });
    }
    return { reply: 'تعذّر إكمال الطلب، يرجى المحاولة مرة أخرى.' };
  }
}

@ApiTags('ai-assistant')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('ai-assistant')
class AiAssistantController {
  constructor(private readonly service: AiAssistantService) {}
  @Post('ask')
  ask(@Body() dto: AskDto) {
    return this.service.ask(dto.message);
  }
}

@Module({
  imports: [FlightsModule],
  providers: [AiAssistantService],
  controllers: [AiAssistantController],
})
export class AiAssistantModule {}
