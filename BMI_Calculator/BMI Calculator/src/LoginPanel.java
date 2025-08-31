import javax.swing.*;
import javax.swing.border.EmptyBorder;
import java.awt.*;
import java.awt.event.MouseAdapter;
import java.awt.event.MouseEvent;

/**
 * LoginPanel
 *
 * Handles user login & signup before accessing the app.
 * Uses a callback (LoginSuccess) to notify the parent frame when login succeeds.
 */
class LoginPanel extends JPanel {
    // Callback interface: lets parent know when login succeeds
    interface LoginSuccess {
        void onSuccess(String username);
    }

    private final LoginSuccess cb; // reference to callback

    // UI fields & components
    JTextField userField = new JTextField(16);
    JPasswordField passField = new JPasswordField(16);
    JButton loginBtn = new JButton("Login");
    JButton signupBtn = new JButton("Sign up");
    JLabel status = new JLabel(" "); // status / error messages

    LoginPanel(LoginSuccess cb) {
        this.cb = cb;

        // Panel layout & styling
        setLayout(new BorderLayout(20, 20));
        setBorder(new EmptyBorder(30, 60, 30, 60));
        setBackground(new Color(245, 250, 255));

        // Title label at the top
        JLabel title = new JLabel("BMI Calculator", SwingConstants.CENTER);
        title.setFont(title.getFont().deriveFont(Font.BOLD, 32f));
        title.setForeground(new Color(40, 90, 200));
        title.setBorder(new EmptyBorder(50, 0, 0, 0)); // spacing above
        add(title, BorderLayout.NORTH);

        // Center fields (username + password)
        JPanel fields = new JPanel(new GridBagLayout());
        fields.setOpaque(false);
        GridBagConstraints c = new GridBagConstraints();
        c.insets = new Insets(12, 12, 12, 12);
        c.fill = GridBagConstraints.HORIZONTAL;
        c.weightx = 1.0;

        // Username row
        c.gridx = 0; c.gridy = 0; c.weightx = 0; fields.add(new JLabel("Username"), c);
        c.gridx = 1; c.weightx = 1.0; fields.add(userField, c);

        // Password row
        c.gridx = 0; c.gridy = 1; c.weightx = 0; fields.add(new JLabel("Password"), c);
        c.gridx = 1; c.weightx = 1.0; fields.add(passField, c);

        add(fields, BorderLayout.CENTER);

        // Bottom section (buttons + status + footer)
        JPanel bottom = new JPanel(new BorderLayout());
        bottom.setOpaque(false);

        // Buttons (login & signup)
        JPanel buttons = new JPanel(new FlowLayout(FlowLayout.CENTER, 20, 5));
        buttons.setOpaque(false);

        // Apply consistent theme to buttons
        BMI_Calculator.applyButtonTheme(signupBtn);
        BMI_Calculator.applyButtonTheme(loginBtn);

        buttons.add(signupBtn);
        buttons.add(loginBtn);

        // Wrap buttons slightly higher (visually nicer)
        JPanel buttonsWrapper = new JPanel(new BorderLayout());
        buttonsWrapper.setOpaque(false);
        buttonsWrapper.setBorder(new EmptyBorder(0, 0, 50, 0));
        buttonsWrapper.add(buttons, BorderLayout.CENTER);

        bottom.add(buttonsWrapper, BorderLayout.CENTER);
        bottom.add(status, BorderLayout.NORTH);

        // Footer with clickable copyright
        JLabel copyright = new JLabel("<html><u>© 2025 - The Clutch Crew</u></html>");
        copyright.setHorizontalAlignment(SwingConstants.CENTER);
        copyright.setForeground(new Color(30, 110, 220));
        copyright.setCursor(Cursor.getPredefinedCursor(Cursor.HAND_CURSOR));

        JPanel footer = new JPanel(new BorderLayout());
        footer.setOpaque(false);
        footer.add(bottom, BorderLayout.NORTH);
        footer.add(copyright, BorderLayout.SOUTH);

        add(footer, BorderLayout.SOUTH);

        // Button actions
        loginBtn.addActionListener(e -> login());
        signupBtn.addActionListener(e -> signup());
        passField.addActionListener(e -> login()); // pressing Enter in password field triggers login

        // Open TeamFrame when copyright is clicked
        copyright.addMouseListener(new MouseAdapter() {
            @Override
            public void mouseClicked(MouseEvent e) {
                EventQueue.invokeLater(() -> {
                    TeamFrame tf = new TeamFrame();
                    tf.setVisible(true);
                });
            }
        });
    }

    /**
     * Attempts to log user in.
     * - Validates input
     * - Checks credentials in BMI_Calculator.Store
     * - Calls success callback if valid
     */
    private void login() {
        String u = userField.getText().trim();
        String p = new String(passField.getPassword());

        if (u.isEmpty() || p.isEmpty()) {
            status.setText("Enter username and password");
            return;
        }

        if (BMI_Calculator.Store.verifyUser(u, p)) {
            cb.onSuccess(u); // notify parent of success
        } else {
            status.setText("Invalid credentials");
        }

        // Clear input fields after attempt
        userField.setText(null);
        passField.setText(null);
    }

    /**
     * Creates a new user account.
     * - Validates input
     * - Uses BMI_Calculator.Store to save
     */
    private void signup() {
        String u = userField.getText().trim();
        String p = new String(passField.getPassword());

        if (u.isEmpty() || p.isEmpty()) {
            status.setText("Pick a username and password");
            return;
        }

        if (BMI_Calculator.Store.createUser(u, p)) {
            status.setText("Account created. You can log in.");
        } else {
            status.setText("Username already exists");
        }
    }
}
