import javax.swing.*;
import java.awt.*;
import java.awt.image.BufferedImage;

/**
 * BmiCalculatorFrame
 *
 * Main application window.
 * Uses a CardLayout to switch between:
 *   - LoginPanel (user login/registration)
 *   - AppPanel (main BMI calculator UI after login)
 */
class BmiCalculatorFrame extends JFrame {
    CardLayout card = new CardLayout(); // Layout to swap between screens
    JPanel root = new JPanel(card);     // Root container for panels
    LoginPanel loginPanel;              // Login/register panel
    AppPanel appPanel;                  // Main app panel

    public BmiCalculatorFrame() {
        super("BMI Calculator — Login");
        setDefaultCloseOperation(WindowConstants.EXIT_ON_CLOSE);
        setSize(960, 640);
        setLocationRelativeTo(null); // Center window on screen

        // Initialize panels
        loginPanel = new LoginPanel(this::onLoginSuccess);
        appPanel = new AppPanel(this::onLogout);

        // Add them to root container with identifiers
        root.add(loginPanel, "login");
        root.add(appPanel, "app");

        // Show login screen first
        setContentPane(root);
        card.show(root, "login");

        // Set custom app icon
        setIconImage(makeIcon());
    }

    /**
     * Sets the chosen image as the logo of the application.
     */
    private Image makeIcon() {
        return new ImageIcon(getClass().getResource("/App_Logo.png")).getImage();
    }


    /**
     * Called when user successfully logs in.
     * Switches to the AppPanel and updates window title.
     */
    private void onLoginSuccess(String username) {
        setTitle("BMI Calculator — " + username);
        appPanel.setUser(username);
        card.show(root, "app");
    }

    /**
     * Called when user logs out.
     * Returns back to the login screen.
     */
    private void onLogout() {
        setTitle("BMI Calculator — Login");
        card.show(root, "login");
    }
}
