import javax.swing.*;
import java.awt.*;
import java.awt.event.WindowEvent;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Locale;

// Frame for BMI Assistant Chatbot (integrated with Gemini API)
public class chatBotFrame extends JFrame {
    private JPanel chatPanel = new JPanel();         // Holds chat bubbles
    private JScrollPane scroll;                      // Scrollable chat area
    private JTextField inputField = new JTextField();// User input field
    private JButton sendBtn = new JButton("Send");   // Send button
    private JButton backBtn = new JButton("← Back"); // Back button
    private final String username;                   // Current user

    // Constructor: initializes UI
    public chatBotFrame(String username) {
        super("BMI Assistant Chatbot");
        this.username = username;

        setSize(960, 640);
        setLocationRelativeTo(null);
        setLayout(new BorderLayout(10, 10));
        getContentPane().setBackground(new Color(230, 240, 250));

        // --- Top bar: Back button & title ---
        JPanel topPanel = new JPanel(new BorderLayout());
        topPanel.setBackground(new Color(59, 130, 246));

        // Back button styling
        backBtn.setFocusPainted(false);
        backBtn.setBackground(new Color(59, 130, 246));
        backBtn.setForeground(Color.WHITE);
        backBtn.setBorder(BorderFactory.createEmptyBorder(8, 16, 8, 16));
        backBtn.setFont(new Font("Segoe UI", Font.BOLD, 13));
        backBtn.setCursor(new Cursor(Cursor.HAND_CURSOR));
        backBtn.addActionListener(e -> this.dispatchEvent(new WindowEvent(this, WindowEvent.WINDOW_CLOSING)));
        topPanel.add(backBtn, BorderLayout.EAST);

        JLabel title = new JLabel(" BMI Assistant Chatbot - Powered by Gemini");
        title.setForeground(Color.WHITE);
        title.setFont(new Font("Segoe UI", Font.BOLD, 16));
        topPanel.add(title, BorderLayout.WEST);
        add(topPanel, BorderLayout.NORTH);

        // --- Chat area ---
        chatPanel.setLayout(new BoxLayout(chatPanel, BoxLayout.Y_AXIS));
        chatPanel.setBackground(new Color(230, 240, 250));
        scroll = new JScrollPane(chatPanel);
        scroll.setBorder(BorderFactory.createEmptyBorder(10, 20, 10, 20));
        add(scroll, BorderLayout.CENTER);

        // --- Input area (text field + send button) ---
        JPanel inputPanel = new JPanel(new BorderLayout(6, 6));
        inputPanel.setBorder(BorderFactory.createEmptyBorder(5, 10, 10, 10));
        inputPanel.add(inputField, BorderLayout.CENTER);
        applyButtonTheme(sendBtn);
        inputPanel.add(sendBtn, BorderLayout.EAST);
        add(inputPanel, BorderLayout.SOUTH);

        // Event listeners
        sendBtn.addActionListener(e -> sendQuery());
        inputField.addActionListener(e -> sendQuery());

        // Welcome message
        SwingUtilities.invokeLater(() -> appendMessage("Gemini Chatbot",
                "Hi! I'm your BMI Assistant Chatbot. Ask me about health, BMI, body fat%, gym, nutrition, or exercise.",
                false));
    }

    // Handle user query: send to Gemini API and display response
    private void sendQuery() {
        String query = inputField.getText().trim();
        if (query.isEmpty()) return;

        appendMessage("You", query, true);
        inputField.setText("");

        // Load latest BMI record for context
        // Load latest BMI record for context
        List<BMI_Calculator.Record> records = BMI_Calculator.Store.loadRecords(username);

        BMI_Calculator.Record latest = null;
        if (!records.isEmpty()) {
            records.sort((a, b) -> b.date.compareTo(a.date)); // newest first
            latest = records.get(0); // pick most recent by date
        }

        // Prepare personalized context if available
        String context = "";
        if (latest != null) {
            context = String.format(Locale.US,
                    "User name: %s\nAge: %d\nGender: %s\nBMI: %.2f\nBody Fat%%: %.1f\nWeight: %.1f kg\nHeight: %.1f cm\nCategory: %s",
                    username,
                    latest.age,
                    latest.gender,
                    latest.bmi,
                    latest.bodyFatPct,
                    latest.weightKg,
                    latest.heightCm,
                    latest.category
            );
        }

        final String finalContext = context;
        final String finalQuery = query;

        // Run API call in background thread (non-blocking)
        new Thread(() -> {
            try {
                String response = callGeminiAPI(finalQuery, finalContext);
                SwingUtilities.invokeLater(() -> appendMessage("Gemini Chatbot", response, false));
            } catch (Exception ex) {
                SwingUtilities.invokeLater(() -> appendMessage("Gemini Chatbot", "[Error connecting to API]", false));
            }
        }).start();
    }

    // Call Gemini API with query + context
    private String callGeminiAPI(String query, String context) throws IOException {
        String endpoint = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent";
        String apiKey = "AIzaSyBFMR0z1TRQstWTQlf7EMiU2Y1m0AoIdTA";  // TODO: Replace with your API Key

        // System instructions for chatbot behavior
        String systemPrompt =
                "You are a highly specialized BMI & Fitness Assistant.\n" +
                        "- Only answer questions related to health, fitness, nutrition, body fat%, BMI, gym, and exercise.\n" +
                        "- If the user asks anything off-topic (politics, history, celebrities, random facts), respond only with: " +
                        "\"I can only answer questions related to health, gym, nutrition, body fat%, and BMI.\"\n" +
                        "- If the user expresses thanks or appreciation, respond only with: \"I am Glad that I could help you\".\n" +
                        "- Use a concise, expert tone. 1–4 sentences. Provide clear, practical guidance.\n" +
                        "- Use the following user context to personalize your advice:\n" + context;

        String fullPrompt = systemPrompt + "\n\nUser query: " + query;

        // Build JSON payload
        String payload = "{"
                + "\"contents\": ["
                + "  { \"parts\": [{ \"text\": \"" + escapeJson(fullPrompt) + "\" }] }"
                + "],"
                + "\"generationConfig\": {"
                + "  \"temperature\": 0.3,"
                + "  \"topP\": 0.9,"
                + "  \"topK\": 40,"
                + "  \"maxOutputTokens\": 512"
                + "}"
                + "}";

        // Setup HTTP connection
        URL url = new URL(endpoint);
        HttpURLConnection conn = (HttpURLConnection) url.openConnection();
        conn.setRequestMethod("POST");
        conn.setRequestProperty("Content-Type", "application/json");
        conn.setRequestProperty("X-goog-api-key", apiKey);
        conn.setDoOutput(true);
        conn.getOutputStream().write(payload.getBytes(StandardCharsets.UTF_8));

        int code = conn.getResponseCode();
        InputStream is = (code >= 200 && code < 300) ? conn.getInputStream() : conn.getErrorStream();

        StringBuilder sb = new StringBuilder();
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(is, StandardCharsets.UTF_8))) {
            String line;
            while ((line = reader.readLine()) != null) sb.append(line);
        }

        String raw = sb.toString();

        if (code < 200 || code >= 300) {
            return "API error " + code + ": " + raw;
        }

        // Extract clean response text
        return extractTextFromResponse(raw);
    }

    // Extracts chatbot's reply text from raw JSON response
    private String extractTextFromResponse(String rawResponse) {
        String textStartMarker = "\"text\": \"";
        int textStartIndex = rawResponse.indexOf(textStartMarker);

        if (textStartIndex != -1) {
            textStartIndex += textStartMarker.length();
            int textEndIndex = rawResponse.indexOf("\\n", textStartIndex);  // Stop at newline

            if (textEndIndex != -1) {
                return rawResponse.substring(textStartIndex, textEndIndex);
            }
        }
        return "[No valid response found]"; // Default fallback
    }

    // Escapes text for JSON safety
    private String escapeJson(String text) {
        return text.replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\n", "\\n");
    }

    // Append message bubble to chat panel
    private void appendMessage(String sender, String message, boolean isUser) {
        JPanel bubble = new JPanel(new BorderLayout());
        bubble.setBorder(BorderFactory.createEmptyBorder(5, 10, 5, 10));
        bubble.setOpaque(false);

        JLabel msgLabel = new JLabel("<html><body style='width: 300px'>" + message.replace("\n", "<br>") + "</body></html>");
        msgLabel.setFont(new Font("Segoe UI", Font.PLAIN, 14));
        msgLabel.setOpaque(true);
        msgLabel.setBorder(BorderFactory.createEmptyBorder(8, 12, 8, 12));

        if (isUser) {
            msgLabel.setBackground(new Color(220, 248, 198)); // green bubble
            bubble.add(msgLabel, BorderLayout.EAST);
        } else {
            msgLabel.setBackground(Color.WHITE); // white bubble
            bubble.add(msgLabel, BorderLayout.WEST);
        }

        chatPanel.add(bubble);
        chatPanel.revalidate();
        chatPanel.repaint();

        // Auto-scroll to bottom
        SwingUtilities.invokeLater(() -> {
            JScrollBar vertical = scroll.getVerticalScrollBar();
            vertical.setValue(vertical.getMaximum());
        });
    }

    // Apply consistent theme for buttons
    private void applyButtonTheme(JButton button) {
        button.setFocusPainted(false);
        button.setBackground(new Color(59, 130, 246));
        button.setForeground(Color.WHITE);
        button.setBorder(BorderFactory.createEmptyBorder(8, 16, 8, 16));
        button.setFont(new Font("Segoe UI", Font.BOLD, 13));
        button.setCursor(new Cursor(Cursor.HAND_CURSOR));
    }
}
