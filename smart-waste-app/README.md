# Smart Waste Segregator ♻️

AI-powered mobile app that classifies waste (Plastic, Paper, Glass, Metal, Cardboard, Trash) using a TensorFlow Lite model, built with Flutter.

## 🚀 Features
- Capture or upload a photo
- On-device TFLite inference (offline)
- Confidence score + disposal tips

## 🛠️ Tech Stack
- TensorFlow / Keras → TFLite
- Flutter (Android/iOS)
- Dataset: [TrashNet](https://github.com/garythung/trashnet)

## 📂 Project Structure
```
smart-waste-app/
  ├── model/        # ML training + exported model
  ├── app/          # Flutter mobile app
  └── README.md
```

## 🔧 How to Run
1. Clone the repo:
   ```bash
   git clone https://github.com/your-username/smart-waste-app.git
   ```
2. Train model (optional):
   ```bash
   cd model
   python train_model.py
   ```
3. Run Flutter app:
   ```bash
   cd app
   flutter pub get
   flutter run
   ```

## 🤝 Contributions
Feel free to fork and improve!
