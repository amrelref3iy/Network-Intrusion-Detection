# 🛡️ Network Intrusion Detection System Using Machine Learning

A Machine Learning-based Network Intrusion Detection System designed to analyze network traffic and detect malicious activities using classification algorithms.

The system uses the XGBoost algorithm to classify network traffic into benign or different types of cyberattacks through an interactive web dashboard.

## 📌 Project Overview

The main objective of this project is to develop an intelligent system capable of identifying network intrusions by analyzing network traffic features.

The system is trained using the CIC-IDS2017 dataset and provides a web interface where users can upload CSV files containing network traffic records and receive prediction results.

## ✨ Features

- Multi-class network traffic classification.
- Detection of benign and malicious traffic.
- Machine Learning-based intrusion detection.
- XGBoost classification model.
- CSV file upload and analysis.
- Attack statistics and visualization.
- Prediction confidence scores.
- Interactive cybersecurity dashboard.
- REST API for model predictions.

## 🧰 Technologies Used

### Machine Learning
- Python
- Pandas
- NumPy
- Scikit-learn
- XGBoost
- Joblib

### Backend
- FastAPI
- Uvicorn
- Python

### Frontend
- React.js
- Vite
- JavaScript
- Axios
- Recharts
- Lucide React
- CSS

## 📊 Dataset

This project uses the **Enhancement CIC-IDS2017 Dataset**.

The dataset contains network traffic records representing benign activities and different types of cyberattacks.

The dataset is used for preprocessing, model training, and evaluation.

Note: The original dataset is not included in this repository because of its large size.

## 🤖 Machine Learning Models

The following classification algorithms were implemented and evaluated:

1. Decision Tree
2. Random Forest
3. XGBoost

XGBoost was selected as the final model and integrated into the FastAPI backend.

### XGBoost Performance

- Accuracy: 99.91%
- Classification Type: Multi-Class Classification
- Evaluation Metric: Accuracy, Precision, Recall, and F1-Score.

*Note: These results were obtained using the project's current train/test split. Performance may vary on unseen network traffic.*

## 🏗️ Project Structure

```text
Network-Intrusion-Detection/
│
├── backend/
│   └── app/
│       ├── main.py
│       ├── routes/
│       ├── schemas/
│       └── services/
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── models/
│   ├── xgboost_model.pkl
│   └── label_encoder.pkl
│
├── notebooks/
│   └── 01_data_preprocessing.ipynb
│
├── reports/
│   └── results/
│
├── requirements.txt
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/amrelref3iy/Network-Intrusion-Detection.git
```

```bash
cd Network-Intrusion-Detection
```

### 2. Create a Virtual Environment

```bash
python -m venv .venv
```

Activate the environment on Windows:

```powershell
.venv\Scripts\Activate.ps1
```

### 3. Install Backend Dependencies

```bash
pip install -r requirements.txt
```

### 4. Run the Backend

From the project root directory:

```bash
python -m uvicorn backend.app.main:app --reload
```

Backend URL:

http://127.0.0.1:8000

API Documentation:

http://127.0.0.1:8000/docs

### 5. Run the Frontend

Open a new terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Frontend URL:

http://localhost:5173

## 🔌 API Documentation

### Predict Network Intrusions

**Endpoint:**

`POST /api/predict`

The API accepts a CSV file containing the required network traffic features.

### Example Response

```json
{
  "filename": "sample.csv",
  "total_records": 100,
  "benign_records": 80,
  "attack_records": 20,
  "attack_summary": {
    "BENIGN": 80,
    "DDoS": 10,
    "Portscan": 10
  },
  "predictions": [
    {
      "predicted_attack": "BENIGN",
      "confidence": 99.98
    }
  ]
}
```

## 🌐 Deployment

The project is planned to be deployed using:

- **Render Static Site:** React frontend.
- **Render Web Service:** FastAPI backend.

Live Demo: Coming Soon

API Documentation: Coming Soon

## ⚠️ Important Notes

- The trained model files must be available inside the `models/` directory.
- Uploaded CSV files must contain all required model features.
- The original dataset is not included because of its large size.
- Prediction confidence is the model's reported confidence score, not a guarantee of correctness.
- The reported accuracy reflects the current experimental evaluation and does not guarantee the same performance on real-world traffic.

## 👨‍💻 Author

**Amr ELrefaiy**

Electronics and Computer Engineering Student

GitHub: [Amr ELrefaiy](https://github.com/amrelref3iy)

---

**Developed as a Machine Learning and Cybersecurity Project.**
