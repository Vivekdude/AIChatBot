from openai import AsyncOpenAI
from typing import AsyncGenerator
from app.config import get_settings

settings = get_settings()
client = AsyncOpenAI(api_key=settings.openai_api_key)


async def get_chat_completion(messages: list[dict]) -> str:
    """Get a complete response from OpenAI."""
    response = await client.chat.completions.create(
        model=settings.model_name,
        messages=messages,
        temperature=0.7,
        max_tokens=2000,
    )
    return response.choices[0].message.content


async def get_chat_completion_stream(messages: list[dict]) -> AsyncGenerator[str, None]:
    """Get a streaming response from OpenAI."""
    stream = await client.chat.completions.create(
        model=settings.model_name,
        messages=messages,
        temperature=0.7,
        max_tokens=2000,
        stream=True,
    )

    async for chunk in stream:
        if chunk.choices[0].delta.content is not None:
            yield chunk.choices[0].delta.content


def format_messages_for_api(messages: list) -> list[dict]:
    """Format database messages for OpenAI API."""
    return [
        {"role": msg.role, "content": msg.content}
        for msg in messages
    ]
