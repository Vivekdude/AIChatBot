from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
import json
from app.database import get_db
from app.models import Conversation, Message
from app.schemas import ChatRequest, ChatResponse, MessageResponse
from app.services.openai_service import (
    get_chat_completion,
    get_chat_completion_stream,
    format_messages_for_api,
)

router = APIRouter(prefix="/chat", tags=["chat"])


@router.post("/", response_model=ChatResponse)
async def send_message(request: ChatRequest, db: AsyncSession = Depends(get_db)):
    """Send a message and get AI response (non-streaming)."""
    # Get or create conversation
    if request.conversation_id:
        result = await db.execute(
            select(Conversation)
            .options(selectinload(Conversation.messages))
            .where(Conversation.id == request.conversation_id)
        )
        conversation = result.scalar_one_or_none()
        if not conversation:
            raise HTTPException(status_code=404, detail="Conversation not found")
    else:
        conversation = Conversation(title=request.message[:50] + "..." if len(request.message) > 50 else request.message)
        db.add(conversation)
        await db.commit()
        await db.refresh(conversation)
        conversation.messages = []

    # Save user message
    user_message = Message(
        conversation_id=conversation.id,
        role="user",
        content=request.message
    )
    db.add(user_message)
    await db.commit()

    # Prepare messages for OpenAI
    messages_for_api = format_messages_for_api(conversation.messages) + [
        {"role": "user", "content": request.message}
    ]

    # Get AI response
    try:
        ai_content = await get_chat_completion(messages_for_api)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI service error: {str(e)}")

    # Save AI response
    ai_message = Message(
        conversation_id=conversation.id,
        role="assistant",
        content=ai_content
    )
    db.add(ai_message)
    await db.commit()
    await db.refresh(ai_message)

    return ChatResponse(
        message=MessageResponse.model_validate(ai_message),
        conversation_id=conversation.id
    )


@router.post("/stream")
async def send_message_stream(request: ChatRequest, db: AsyncSession = Depends(get_db)):
    """Send a message and get AI response (streaming)."""
    # Get or create conversation
    if request.conversation_id:
        result = await db.execute(
            select(Conversation)
            .options(selectinload(Conversation.messages))
            .where(Conversation.id == request.conversation_id)
        )
        conversation = result.scalar_one_or_none()
        if not conversation:
            raise HTTPException(status_code=404, detail="Conversation not found")
    else:
        conversation = Conversation(title=request.message[:50] + "..." if len(request.message) > 50 else request.message)
        db.add(conversation)
        await db.commit()
        await db.refresh(conversation)
        conversation.messages = []

    # Save user message
    user_message = Message(
        conversation_id=conversation.id,
        role="user",
        content=request.message
    )
    db.add(user_message)
    await db.commit()

    # Prepare messages for OpenAI
    messages_for_api = format_messages_for_api(conversation.messages) + [
        {"role": "user", "content": request.message}
    ]

    async def generate():
        full_response = ""
        try:
            # Send conversation_id first
            yield f"data: {json.dumps({'conversation_id': conversation.id})}\n\n"

            async for chunk in get_chat_completion_stream(messages_for_api):
                full_response += chunk
                yield f"data: {json.dumps({'content': chunk})}\n\n"

            # Save complete AI response
            ai_message = Message(
                conversation_id=conversation.id,
                role="assistant",
                content=full_response
            )
            db.add(ai_message)
            await db.commit()
            await db.refresh(ai_message)

            yield f"data: {json.dumps({'done': True, 'message_id': ai_message.id})}\n\n"
        except Exception as e:
            yield f"data: {json.dumps({'error': str(e)})}\n\n"

    return StreamingResponse(
        generate(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
        }
    )
