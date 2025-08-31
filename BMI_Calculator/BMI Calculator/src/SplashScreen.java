import javax.swing.*;
import java.awt.*;

/**
 * SplashScreen
 *
 * A simple splash screen that shows the app logo and "Loading..." text
 * for a couple of seconds before launching the main BMI calculator frame.
 */
class SplashScreen extends JFrame {

    public SplashScreen() {
        // Remove window decorations (title bar, close button, etc.)
        setUndecorated(true);
        setSize(400, 300);
        setLocationRelativeTo(null); // Center the splash screen

        // Main panel that holds logo + loading text
        JPanel panel = new JPanel(new BorderLayout());
        panel.setBackground(Color.WHITE);

        // Load logo image from resources (src folder)
        ImageIcon rawIcon = new ImageIcon(getClass().getResource("/App_Logo.png"));

        // Scale image to fit nicely into splash window
        Image scaledImg = rawIcon.getImage().getScaledInstance(200, 200, Image.SCALE_SMOOTH);
        ImageIcon icon = new ImageIcon(scaledImg);

        // Logo label
        JLabel logo = new JLabel(icon);
        logo.setHorizontalAlignment(SwingConstants.CENTER);
        panel.add(logo, BorderLayout.CENTER);

        // "Loading..." label below the logo
        JLabel loading = new JLabel("Loading...", SwingConstants.CENTER);
        loading.setFont(new Font("Arial", Font.PLAIN, 16));
        loading.setBorder(BorderFactory.createEmptyBorder(10, 10, 10, 10));
        panel.add(loading, BorderLayout.SOUTH);

        // Add panel to frame
        add(panel);

        // Timer that waits 2 seconds, then closes splash and opens login screen
        Timer timer = new Timer(2000, e -> {
            dispose(); // Close splash screen
            SwingUtilities.invokeLater(() -> {
                new BmiCalculatorFrame().setVisible(true); // Launch main frame
            });
        });
        timer.setRepeats(false); // Run only once
        timer.start();
    }
}
