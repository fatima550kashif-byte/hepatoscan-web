# HepatoScan AI Model Evaluation & Failure Analysis (Stage 8)

- **Inference Endpoint:** `https://fatoomi-hepatoscan-api.hf.space/predict`
- **Evaluated At:** 2026-12-18T10:21:36.651Z
- **Live Sample Count:** 5 real liver MRI scans
- **Live Sample Accuracy:** **5/5 (100.00%)**
- **Average Live Latency:** **1993 ms**

## 1. Live Inference Evaluation Table
| # | File | Expected Class | Predicted Class | Confidence | Latency (ms) | Result |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `scan_angiosarcoma.png` | Angiosarcoma | Angiosarcoma | 100.00% | 2494 | **PASS** |
| 2 | `scan_cholangiocarcinoma.png` | Cholangiocarcinoma | Cholangiocarcinoma | 100.00% | 2316 | **PASS** |
| 3 | `scan_hcc.png` | HCC | Hepatocellular Carcinoma | 99.97% | 2462 | **PASS** |
| 4 | `scan_healthy.png` | Healthy | Healthy | 100.00% | 1117 | **PASS** |
| 5 | `scan_hemangioma.png` | Hemangioma | Hemangioma | 99.99% | 1577 | **PASS** |

## 2. Live Failure Cases
No misclassifications occurred in this live sample batch. Refer to `04_test_confusion_matrix.png` and the full held-out test-set classification report below for class-level confusion analysis.

## 3. Full Held-Out Test Set Metrics (`classification_report.csv`)
```csv
,precision,recall,f1-score,support
Angiosarcoma,1.0,1.0,1.0,357.0
Cholangiocarcinoma,1.0,1.0,1.0,377.0
Healthy,1.0,1.0,1.0,360.0
Hemangioma,1.0,1.0,1.0,356.0
Hepatocellular_Carcinoma,1.0,1.0,1.0,349.0
accuracy,1.0,1.0,1.0,1.0
macro avg,1.0,1.0,1.0,1799.0
weighted avg,1.0,1.0,1.0,1799.0
```

## 4. Dataset Class Distribution (`class_summary_table.csv`)
```csv
class_name,image_count,share_pct,mean_width,mean_height,mean_size_kb,mean_intensity,std_intensity
Cholangiocarcinoma,2512,20.95,256.0,256.0,33.325716560509555,80.5388694267516,69.85536624203822
Healthy,2400,20.01,256.0,256.0,64.26689999999999,77.99935,68.81011666666667
Angiosarcoma,2376,19.81,256.0,256.0,31.772222222222222,78.05503367003368,66.68670033670034
Hemangioma,2376,19.81,256.0,256.0,64.22500000000001,77.52988215488216,64.76882154882155
Hepatocellular_Carcinoma,2328,19.41,256.0,256.0,65.52762886597938,80.57484536082474,67.44743986254296
```
