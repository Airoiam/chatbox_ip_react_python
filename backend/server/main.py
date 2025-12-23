from fastapi import FastAPI, Request, HTTPException
import requests as req
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
from datetime import datetime
import time

app = FastAPI(title="IP Find API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def root():
    return {
        "message": "Json API for displaying IP",
        "endpoints": {
            "GET /api/ip": "Get your IP information"
        }
    }


@app.get("/api/ip")
async def get_ip(request: Request):
    try:
        client_ip = request.client.port
        try:
            url = "https://api.myip.com"
            response = req.get(url, timeout=5)
            response.raise_for_status()
            req_data = response.json()

            SayIp = req_data.get('ip', 'N/A')
            SayCountry = req_data.get('country', 'N/A')
            SayCode = req_data.get('cc', 'N/A')
            source = "external_api"

        except Exception as api_error:
            print(f"External API Failed!!! {api_error}")
            SayIp = client_ip
            SayCountry = "IRAN"
            SayCode = "IR"
            source = client_ip

        return {
            "success": True,
            "ip": SayIp,
            "location": SayCountry,
            "code": SayCode,
            "message": "Response received successfully.",
            "timestamp": datetime.now().isoformat(sep="/"),
            "source": source,
            "client_ip": client_ip
        }

    except Exception as connection_error:
        raise HTTPException(
            status_code=500,
            det=f"internal server error: {str(connection_error)}"
        )


@app.get("/api/test")
async def test_endpoint():
    return {
        "success": True,
        "message": "api is working ✓",
        "timestamp": datetime.now().isoformat(sep="/")
    }

if __name__ == "__main__":
    print("python server running ...", "\nhttp://localhost:8000")
    print("\nEndpoint: GET /api/ip")
    uvicorn.run(app, host="0.0.0.0", port=8000, log_level="info")
