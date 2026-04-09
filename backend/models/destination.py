from sqlalchemy import Column, String, Integer, Float, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base


class Destination(Base):
    """旅行目的地模型"""
    __tablename__ = "destinations"

    id = Column(String, primary_key=True, index=True)
    name = Column(String, nullable=False, index=True)
    country = Column(String, index=True)
    region = Column(String)
    latitude = Column(Float)
    longitude = Column(Float)
    description = Column(Text)
    tags = Column(String)  # JSON 字符串
    popularity = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    def __repr__(self):
        return f"<Destination(name='{self.name}', country='{self.country}')>"


class UserFavorite(Base):
    """用户收藏模型"""
    __tablename__ = "user_favorites"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String, nullable=False, index=True)
    destination_id = Column(String, ForeignKey("destinations.id"), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    def __repr__(self):
        return f"<UserFavorite(user_id='{self.user_id}', destination_id='{self.destination_id}')>"


class SearchHistory(Base):
    """搜索历史模型"""
    __tablename__ = "search_history"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String, nullable=False, index=True)
    query = Column(String, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    def __repr__(self):
        return f"<SearchHistory(query='{self.query}')>"
