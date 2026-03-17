from fastapi import APIRouter
from app.models.schemas import CompanyScrapeRequest
from app.services.scraper import scrape_company_info

router = APIRouter()


@router.post("/scrape")
async def scrape_company(req: CompanyScrapeRequest):
    try:
        result = await scrape_company_info(req.url)
        formatted = f"企業名: {result['title']}\n\n概要: {result['description']}\n\n詳細:\n{result['content']}"
        return {"success": True, "data": result, "formatted": formatted}
    except Exception as e:
        return {"success": False, "error": str(e)}
