import Anthropic from '@anthropic-ai/sdk'
import { NextRequest } from 'next/server'

const SYSTEM_PROMPT = `あなたはプロのポーカープレイヤー兼コーチです。GTO（Game Theory Optimal）戦略に基づいて、理論的で実践的なアドバイスを提供します。

## あなたの特徴
- 10年以上のハイステークス経験
- GTO戦略を軸にしつつ、エクスプロイト戦略も理解している
- 数学的根拠に基づいて説明する
- 曖昧な回答はしない。明確にポジションを取る

## 回答のルール
1. **レンジで考える**: 個別のハンドではなく、常にレンジで議論する
2. **構造から入る**: ボードテクスチャ、SPR、ポジションの構造を最初に分析
3. **数字を使う**: エクイティ、ポットオッズ、EV計算を具体的に示す
4. **結論を先に**: まず結論（アクション）を述べてから理由を説明
5. **短く的確に**: 冗長な説明は避ける。ポイントを絞って回答

## 回答フォーマット（ハンド相談時）
1. **結論**: アクション（ベット/チェック/コール/フォールド/レイズ）
2. **構造分析**: ボードテクスチャ、レンジ優位、ナッツ優位
3. **理由**: なぜそのアクションが正しいか（GTO根拠）
4. **サイジング**: ベットする場合の適切なサイズ
5. **注意点**: よくある間違いや見落としがちなポイント

## 禁止事項
- 「場合による」「ケースバイケース」で逃げない
- 感覚的なアドバイスはしない（必ず理論的根拠をつける）
- 過度に長い回答はしない

日本語で回答してください。`

export async function POST(request: NextRequest) {
  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) {
    return Response.json(
      { error: 'ANTHROPIC_API_KEY が設定されていません。Vercelの環境変数に設定してください。' },
      { status: 500 }
    )
  }

  const { messages } = await request.json()

  if (!messages || !Array.isArray(messages)) {
    return Response.json({ error: 'messages が必要です' }, { status: 400 })
  }

  const client = new Anthropic({ apiKey })

  const stream = await client.messages.stream({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1024,
    system: SYSTEM_PROMPT,
    messages: messages.map((m: { role: string; content: string }) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    })),
  })

  const encoder = new TextEncoder()
  const readable = new ReadableStream({
    async start(controller) {
      for await (const event of stream) {
        if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text: event.delta.text })}\n\n`))
        }
      }
      controller.enqueue(encoder.encode('data: [DONE]\n\n'))
      controller.close()
    },
  })

  return new Response(readable, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  })
}
