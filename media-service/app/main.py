import os
import io
from datetime import datetime
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from PIL import Image
import boto3
from botocore.exceptions import ClientError
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="Media Service API", version="1.0.0")


# Configuration MinIO
MINIO_ENDPOINT = os.getenv("MINIO_ENDPOINT", "minio:9000")
MINIO_ACCESS_KEY = os.getenv("MINIO_ACCESS_KEY", "minioadmin")
MINIO_SECRET_KEY = os.getenv("MINIO_SECRET_KEY", "minioadmin")
MINIO_BUCKET = os.getenv("MINIO_BUCKET", "portfolio-media")

s3_client = boto3.client(
    "s3",
    endpoint_url=f"http://{MINIO_ENDPOINT}",
    aws_access_key_id=MINIO_ACCESS_KEY,
    aws_secret_access_key=MINIO_SECRET_KEY,
    region_name="us-east-1"
)

def ensure_bucket_exists():
    try:
        s3_client.head_bucket(Bucket=MINIO_BUCKET)
    except ClientError:
        s3_client.create_bucket(Bucket=MINIO_BUCKET)

@app.on_event("startup")
def startup_event():
    ensure_bucket_exists()

@app.get("/")
def read_root():
    return {"message": "Media Service API", "docs": "/docs"}

@app.get("/api/media/health")
def health_check():
    return {"status": "ok", "service": "media-service"}

@app.post("/api/media/upload")
async def upload_file(file: UploadFile = File(...)):
    try:
        # Lire le contenu du fichier
        content = await file.read()
        
        # Générer un nom de fichier unique
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        safe_name = file.filename.replace(" ", "_")
        key = f"uploads/{timestamp}_{safe_name}"
        
        # Uploader vers MinIO
        s3_client.put_object(
            Bucket=MINIO_BUCKET,
            Key=key,
            Body=content,
            ContentType=file.content_type
        )
        
        # Générer l'URL publique
        url = f"http://localhost:9000/{MINIO_BUCKET}/{key}"
        
        return {
            "message": "Fichier uploadé avec succès",
            "filename": file.filename,
            "key": key,
            "url": url,
            "size": len(content),
            "content_type": file.content_type
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/media/files")
def list_files():
    try:
        response = s3_client.list_objects_v2(Bucket=MINIO_BUCKET)
        files = []
        for obj in response.get("Contents", []):
            files.append({
                "key": obj["Key"],
                "size": obj["Size"],
                "last_modified": obj["LastModified"].isoformat(),
                "url": f"http://localhost:9000/{MINIO_BUCKET}/{obj['Key']}"
            })
        return files
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))