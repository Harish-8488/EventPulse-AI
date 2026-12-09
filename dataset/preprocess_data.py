
import pandas as pd
import os

# Load dataset
folder = os.path.dirname(__file__)
file_path = os.path.join(folder, "event_crowd.csv")

df = pd.read_csv(file_path)

print("----- ORIGINAL DATASET -----")
print("Total records:", len(df))
print("\nDataset columns:")
print(df.columns.tolist())

# Check missing values
print("\n----- MISSING VALUES -----")
print(df.isnull().sum())

# Check duplicate records
print("\nDuplicate records:", df.duplicated().sum())

# Remove duplicates
df = df.drop_duplicates()

# Remove rows with missing values
df = df.dropna()

# Save cleaned dataset
output_path = os.path.join(folder, "cleaned_dataset.csv")
df.to_csv(output_path, index=False)

# Display final information
print("\n----- CLEANED DATASET -----")
print("Total records:", len(df))
print("\nCrowd level distribution:")
print(df["crowd_level"].value_counts())

print("\nCleaned dataset saved successfully!")
