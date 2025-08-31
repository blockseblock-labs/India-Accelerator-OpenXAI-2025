import javax.swing.*;
import javax.swing.border.EmptyBorder;
import javax.swing.table.DefaultTableModel;
import java.awt.*;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.*;

class AppPanel extends JPanel {
    // Callback interface to notify when user logs out
    interface Logout {
        void run();
    }

    private final Logout onLogout; // reference to parent logout handler
    private String username;       // current logged-in user

    // Input fields for user data
    JTextField heightCm = new JTextField(6);
    JTextField weightKg = new JTextField(6);
    JTextField age = new JTextField(4);
    JComboBox<String> gender = new JComboBox<>(new String[]{"Male", "Female", "Other"});
    JSpinner dateSpinner;  // date picker for measurement entry
    JButton calcBtn = new JButton("Calculate & Save");

    // Labels for calculated results
    JLabel bmiLabel = new JLabel("BMI: —");
    JLabel catLabel = new JLabel("Category: —");
    JLabel fatLabel = new JLabel("Est. Body Fat %: —");

    // Table model to show history of records
    DefaultTableModel model = new DefaultTableModel(new Object[]{
            "Date", "BMI", "Weight (kg)", "Height (cm)", "Age", "Category", "Body Fat %"
    }, 0) {
        public boolean isCellEditable(int r, int c) {
            return false; // prevent editing of table cells
        }
    };
    JTable table = new JTable(model);

    // Trend & chart
    JLabel trendLabel = new JLabel("Trend (3 months): —");
    BmiChartPanel chartPanel = new BmiChartPanel();

    // Bottom buttons
    JButton logoutBtn = new JButton("Logout");
    JButton chatbotBtn = new JButton("Gemini Chatbot");

    AppPanel(Logout onLogout) {
        this.onLogout = onLogout;
        setLayout(new BorderLayout(12, 12));
        setBorder(new EmptyBorder(12, 12, 12, 12));
        setBackground(new Color(250, 252, 253));

        // Initialize date picker (defaults to today)
        dateSpinner = new JSpinner(new SpinnerDateModel(new Date(), null, null, Calendar.DAY_OF_MONTH));
        JSpinner.DateEditor dateEditor = new JSpinner.DateEditor(dateSpinner, "yyyy-MM-dd");
        dateSpinner.setEditor(dateEditor);

        // Top: Inputs on left, results on right
        JPanel top = new JPanel(new BorderLayout(12, 12));
        top.setOpaque(false);
        top.add(buildInputs(), BorderLayout.WEST);
        top.add(buildResults(), BorderLayout.CENTER);
        add(top, BorderLayout.NORTH);

        // Center: table with BMI history and chart
        JSplitPane split = new JSplitPane(JSplitPane.HORIZONTAL_SPLIT,
                new JScrollPane(table), chartPanel);
        split.setResizeWeight(0.55); // table takes more space
        add(split, BorderLayout.CENTER);

        // Bottom: trend info and buttons
        JPanel bottom = new JPanel(new BorderLayout());
        bottom.setOpaque(false);
        trendLabel.setBorder(new EmptyBorder(8, 0, 0, 0));
        bottom.add(trendLabel, BorderLayout.WEST);

        // Button group for logout/chatbot
        JPanel buttonPanel = new JPanel(new FlowLayout(FlowLayout.CENTER, 20, 5));
        buttonPanel.setOpaque(false);
        BMI_Calculator.applyButtonTheme(logoutBtn);
        BMI_Calculator.applyButtonTheme(chatbotBtn);
        buttonPanel.add(chatbotBtn);
        buttonPanel.add(logoutBtn);

        bottom.add(buttonPanel, BorderLayout.EAST);
        add(bottom, BorderLayout.SOUTH);

        // Apply theme to calculate button
        BMI_Calculator.applyButtonTheme(calcBtn);

        // Event bindings
        calcBtn.addActionListener(e -> calculateAndSave());
        logoutBtn.addActionListener(e -> onLogout.run());
        chatbotBtn.addActionListener(e -> {
            chatBotFrame cbf = new chatBotFrame(username);
            cbf.setVisible(true);
        });
    }

    // Build the "Inputs" section (height, weight, age, gender, date)
    private JPanel buildInputs() {
        JPanel p = new JPanel();
        p.setLayout(new GridBagLayout());
        p.setBorder(BorderFactory.createTitledBorder("Inputs"));
        p.setOpaque(false);
        GridBagConstraints c = new GridBagConstraints();
        c.insets = new Insets(6, 6, 6, 6);
        c.anchor = GridBagConstraints.WEST;

        int y = 0;
        c.gridx = 0; c.gridy = y;
        p.add(new JLabel("Height (cm)"), c);
        c.gridx = 1; p.add(heightCm, c);
        y++;
        c.gridx = 0; c.gridy = y;
        p.add(new JLabel("Weight (kg)"), c);
        c.gridx = 1; p.add(weightKg, c);
        y++;
        c.gridx = 0; c.gridy = y;
        p.add(new JLabel("Age"), c);
        c.gridx = 1; p.add(age, c);
        y++;
        c.gridx = 0; c.gridy = y;
        p.add(new JLabel("Gender"), c);
        c.gridx = 1; p.add(gender, c);
        y++;
        c.gridx = 0; c.gridy = y;
        p.add(new JLabel("Date"), c);
        c.gridx = 1; p.add(dateSpinner, c);
        y++;
        c.gridx = 0; c.gridy = y; c.gridwidth = 2;
        p.add(calcBtn, c);

        return p;
    }

    // Build the "Results" section (BMI, category, body fat %)
    private JPanel buildResults() {
        JPanel p = new JPanel();
        p.setOpaque(false);
        p.setLayout(new GridLayout(3, 1, 8, 8));
        p.setBorder(BorderFactory.createTitledBorder("Results"));
        p.add(bmiLabel);
        p.add(catLabel);
        p.add(fatLabel);
        return p;
    }

    // Called when user logs in, sets username and loads table
    void setUser(String username) {
        dateSpinner.setValue(new Date()); // reset date to today
        this.username = username;
        reloadTable();
    }

    // Validate input, calculate BMI & body fat, then save to records
    private void calculateAndSave() {
        try {
            double hcm = Double.parseDouble(heightCm.getText().trim());
            double wkg = Double.parseDouble(weightKg.getText().trim());
            int a = Integer.parseInt(age.getText().trim());
            String g = Objects.toString(gender.getSelectedItem(), "Other");

            if (hcm <= 0 || wkg <= 0 || a <= 0) throw new IllegalArgumentException();

            // Get selected date
            Date selected = (Date) dateSpinner.getValue();
            LocalDate date = selected.toInstant().atZone(ZoneId.systemDefault()).toLocalDate();

            // Allow only dates within last 3 months
            LocalDate cutoff = LocalDate.now().minusMonths(3);
            if (date.isBefore(cutoff)) {
                JOptionPane.showMessageDialog(this,
                        "Please select date up to 3 months ago only.",
                        "Invalid Date", JOptionPane.WARNING_MESSAGE);
                return;
            }

            // Calculate BMI and body fat
            double bmi = wkg / Math.pow(hcm / 100.0, 2);
            String cat = BmiLogic.categoryForAdults(bmi);
            double bodyFat = BmiLogic.estimateBodyFatPct(bmi, a, g);

            // Update labels
            bmiLabel.setText(String.format(Locale.US, "BMI: %.2f", bmi));
            catLabel.setText("Category: " + cat);
            fatLabel.setText(String.format(Locale.US, "Est. Body Fat %%: %.1f", bodyFat));

            // Save record to storage
            BMI_Calculator.Record r = new BMI_Calculator.Record(date, bmi, wkg, hcm, a, g, cat, bodyFat);
            BMI_Calculator.Store.appendRecord(username, r);
            reloadTable();
        } catch (Exception ex) {
            // Show friendly message if invalid input is entered
            JOptionPane.showMessageDialog(this,
                    "Please enter valid positive numbers for all fields.",
                    "Invalid Input", JOptionPane.WARNING_MESSAGE);
        }
    }

    // Reload table with last 3 months of data
    private void reloadTable() {
        while (model.getRowCount() > 0) model.removeRow(0);
        java.util.List<BMI_Calculator.Record> all = BMI_Calculator.Store.loadRecords(username);
        LocalDate cutoff = LocalDate.now().minusMonths(3);
        java.util.List<BMI_Calculator.Record> last3 = new ArrayList<>();
        for (BMI_Calculator.Record r : all) if (!r.date.isBefore(cutoff)) last3.add(r);
        last3.sort((a, b) -> b.date.compareTo(a.date)); // newest first

        // Add rows to table
        for (BMI_Calculator.Record r : last3) {
            model.addRow(new Object[]{
                    r.date.toString(), fmt2(r.bmi), fmt2(r.weightKg), fmt1(r.heightCm),
                    r.age, r.category, String.format(Locale.US, "%.1f", r.bodyFatPct)
            });
        }

        updateTrend(last3);       // update label
        chartPanel.setData(last3); // update chart
    }

    // Format to 2 decimal places
    private String fmt2(double v) {
        return String.format(Locale.US, "%.2f", v);
    }

    // Format to 1 decimal place
    private String fmt1(double v) {
        return String.format(Locale.US, "%.1f", v);
    }

    // Update the trend label (BMI changes in last 3 months)
    private void updateTrend(java.util.List<BMI_Calculator.Record> last3) {
        if (last3.isEmpty()) {
            trendLabel.setText("Trend (3 months): —");
            return;
        }

        double first = last3.get(last3.size() - 1).bmi; // oldest
        double last = last3.get(0).bmi;                 // newest

        String direction = last > first ? "increased" : (last < first ? "decreased" : "no change");
        String fromCat = last3.get(last3.size() - 1).category;
        String toCat = last3.get(0).category;
        String catChange = fromCat.equals(toCat) ? "(same category)" : ("(changed: " + fromCat + " → " + toCat + ")");
        trendLabel.setText(String.format(Locale.US, "Trend (3 months): BMI %s by %.2f %s",
                direction, Math.abs(last - first), catChange));
    }

}
