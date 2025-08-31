class BmiLogic {

    /**
     * Returns the BMI category for adults based on the given BMI value.
     * Categories follow WHO standard ranges:
     * - Underweight: BMI < 18.5
     * - Normal: 18.5 ≤ BMI < 25
     * - Overweight: 25 ≤ BMI < 30
     * - Obesity: BMI ≥ 30
     */
    static String categoryForAdults(double bmi) {
        if (bmi < 18.5) return "Underweight";
        if (bmi < 25) return "Normal";
        if (bmi < 30) return "Overweight";
        return "Obesity";
    }

    /**
     * Estimates body fat percentage using the Deurenberg formula:
     * bodyFat% = 1.2 × BMI + 0.23 × age − 10.8 × sex − 5.4
     *
     * @param bmi     Body Mass Index
     * @param age     Age of the person (years)
     * @param gender  "Male", "Female", or other (non-male counts as 0)
     * @return Estimated body fat percentage
     */
    static double estimateBodyFatPct(double bmi, int age, String gender) {
        int sex = ("Male".equalsIgnoreCase(gender)) ? 1 : 0; // Male = 1, Female/Other = 0
        return 1.2 * bmi + 0.23 * age - 10.8 * sex - 5.4;
    }
}
