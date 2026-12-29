import json
import os
from uuid import uuid4

import boto3
from botocore.config import Config


s3 = boto3.client("s3", config=Config(signature_version="s3v4"))
EXPIRES_IN = 300


def handler(event, context):
    object_key = f"{os.environ['UPLOAD_PREFIX']}{uuid4()}"
    upload_url = s3.generate_presigned_url(
        "put_object",
        Params={"Bucket": os.environ["UPLOAD_BUCKET"], "Key": object_key},
        ExpiresIn=EXPIRES_IN,
        HttpMethod="PUT",
    )
    return {
        "statusCode": 200,
        "headers": {"Content-Type": "application/json", "Cache-Control": "no-store"},
        "body": json.dumps({
            "uploadUrl": upload_url,
            "objectKey": object_key,
            "expiresIn": EXPIRES_IN,
        }),
    }
