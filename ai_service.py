from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import tensorflow as tf
from tensorflow.keras.applications.mobilenet_v2 import MobileNetV2, preprocess_input, decode_predictions
from PIL import Image
import numpy as np
import io

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

print("Modeller yükleniyor, lütfen bekleyin...")


gatekeeper_model = MobileNetV2(weights='imagenet')


MODEL_PATH = "fashion_classification_model.h5"
fashion_model = tf.keras.models.load_model(MODEL_PATH)
SINIFLAR = ['Shirts', 'Sweaters', 'Sweatshirts', 'Trousers', 'Tshirts']


GIYIM_ETIKETLERI = [
    'shirt', 'jersey', 'cardigan', 'suit', 'coat', 'jacket', 'cloak', 
    'jean', 'sweatshirt', 'miniskirt', 'trench', 'apron', 'gown', 
    'vest', 'stole', 'poncho', 'bow_tie', 'velvet', 'wool'
]

@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    request_object_content = await file.read()
    image = Image.open(io.BytesIO(request_object_content)).convert("RGB")
    
    
    img_mb = image.resize((224, 224))
    img_array_mb = preprocess_input(np.expand_dims(np.array(img_mb), axis=0))
    
    mb_preds = gatekeeper_model.predict(img_array_mb)
    decoded_preds = decode_predictions(mb_preds, top=5)[0]
    
    
    bulunan_nesneler = [item[1].lower() for item in decoded_preds]
    
    
    kiyafet_mi = any(any(etiket in nesne for etiket in GIYIM_ETIKETLERI) for nesne in bulunan_nesneler)
    
    if not kiyafet_mi:
        
        tespit_edilen = decoded_preds[0][1].replace('_', ' ').capitalize()
        raise HTTPException(
            status_code=406, 
            detail=f"Lütfen bir kıyafet fotoğrafı yükleyin. Sistem bunun bir '{tespit_edilen}' olduğunu düşünüyor."
        )

   
    image_fashion = image.resize((60, 80)) 
    image_array_fashion = np.array(image_fashion) / 255.0
    image_array_fashion = np.expand_dims(image_array_fashion, axis=0)
    
    tahminler = fashion_model.predict(image_array_fashion)[0]
    en_yuksek_2_index = np.argsort(tahminler)[-2:][::-1]
    
    return {
        "kategori": SINIFLAR[en_yuksek_2_index[0]],
        "olasilik": round(float(tahminler[en_yuksek_2_index[0]]) * 100, 2),
        "ikinci_kategori": SINIFLAR[en_yuksek_2_index[1]],
        "ikinci_olasilik": round(float(tahminler[en_yuksek_2_index[1]]) * 100, 2)
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)