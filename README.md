# Titanic Dataset Visualization Project

## Dataset Description
The Titanic dataset contains information about the passengers aboard the RMS Titanic, which sank in 1912 after colliding with an iceberg. The dataset includes demographics, passenger class, fare, and whether each passenger survived.

Source: [Kaggle Titanic Dataset](https://www.kaggle.com/c/titanic)

## Visualizations and Insights

### 1. Survival Rate by Gender
![Survival by Gender](screenshots/survival_by_gender.png)
**Observation**: Female passengers had a significantly higher survival rate (~75%) than male passengers (~20%). This confirms the "women and children first" protocol was followed during the evacuation.

### 2. Survival Rate by Passenger Class
![Survival by Class](screenshots/survival_by_class.png)
**Observation**: First-class passengers had the highest survival rate (~65%), followed by second-class (~45%), and then third-class (~25%). This indicates that socioeconomic status played a major role in survival chances.

### 3. Age Distribution by Survival
![Age Distribution](screenshots/age_distribution.png)
**Observation**: Children (passengers under 15) had a higher survival rate than adults, supporting the "women and children first" protocol. The distribution shows more children survived than perished.

### 4. Fare Distribution by Passenger Class
![Fare by Class](screenshots/fare_by_class.png)
**Observation**: First-class passengers paid significantly higher fares, as expected. There are some outliers in second and third class who paid unusually high fares.

### 5. Age Distribution by Class and Survival (Violin Plot)
![Violin Plot](screenshots/violin_plot.png)
**Observation**: First-class passengers had a slightly older average age compared to other classes. In all classes, children had better survival rates than adults.

### 6. Correlation Heatmap
![Correlation Heatmap](screenshots/correlation_heatmap.png)
**Observation**: 
- Fare and passenger class show the strongest correlation with survival rate
- There's a negative correlation between passenger class and survival (lower class numbers = higher survival)
- Positive correlation between fare and survival (higher fare = better survival chances)

### 7. Count of Survivors vs Non-Survivors
![Survival Count](screenshots/survival_count.png)
**Observation**: The majority of passengers did not survive (about 60% perished, 40% survived), highlighting the tragedy's scale.

### 8. Pairplot of Numerical Features
![Pairplot](screenshots/pairplot.png)
**Observation**: This comprehensive visualization shows relationships between all numerical variables. The most noticeable pattern is that survivors tend to cluster in higher fare categories and lower passenger class numbers.

## Key Insights Summary
1. **Gender was the strongest predictor of survival** - women had much higher survival rates
2. **Socioeconomic status mattered** - first-class passengers had significantly better survival chances
3. **Age played a role** - children had better survival rates than adults
4. **The tragedy was immense** - only about 40% of passengers survived

## How to Run This Project
1. Install required libraries: `pip install pandas seaborn matplotlib numpy jupyter`
2. Download the dataset from Kaggle and place it in the project folder
3. Run Jupyter Notebook: `jupyter notebook`
4. Open and run the `titanic_visualizations.ipynb` file

## File Structure
```
titanic-project/
├── titanic_visualizations.ipynb  # Jupyter notebook with code
├── train.csv                     # Dataset file
├── screenshots/                  # Folder with visualization images
│   ├── survival_by_gender.png
│   ├── survival_by_class.png
│   └── ... (all other screenshots)
└── README.md                     # This file
```