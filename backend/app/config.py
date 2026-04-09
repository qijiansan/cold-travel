from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    # 应用配置
    app_name: str = "冷门旅行平台"
    debug: bool = True
    
    # 数据库配置
    database_url: str = "sqlite+aiosqlite:///data/destinations.db"
    
    # APISpace API 配置
    apispace_api_key: str = ""
    apispace_base_url: str = "https://apispace.com/api/v1"
    
    # CORS 配置
    cors_origins: List[str] = ["*"]
    
    # 日志配置
    log_level: str = "INFO"
    
    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


settings = Settings()
