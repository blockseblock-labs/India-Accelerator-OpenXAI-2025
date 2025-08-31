import javax.swing.*;
import javax.swing.border.EmptyBorder;
import java.awt.*;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardOpenOption;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

public class BMI_Calculator {
    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> {
            // Start the app by showing the splash screen first
            new SplashScreen().setVisible(true);
        });
    }

    /**
     * Handles all storage-related operations:
     * - User registration and authentication
     * - Saving and loading BMI records
     * - Creating required folders and files
     */
    static class Store {
        static final Path ROOT = Paths.get(System.getProperty("user.home"), ".bmi-goat");
        static final Path USERS = ROOT.resolve("users.csv");   // Stores username + salted/hashed password
        static final Path DATA = ROOT.resolve("data");         // Stores individual user BMI records

        // Ensure storage structure exists when the class is first loaded
        static {
            try {
                if (!Files.exists(ROOT)) Files.createDirectories(ROOT);
                if (!Files.exists(DATA)) Files.createDirectories(DATA);
                if (!Files.exists(USERS)) Files.createFile(USERS);
            } catch (IOException e) {
                throw new RuntimeException("Failed to initialize storage", e);
            }
        }

        // ---------------- User Management ----------------

        // Check if a user already exists by looking in users.csv
        static boolean userExists(String username) {
            return readLines(USERS).stream().anyMatch(l -> l.startsWith(username + ","));
        }

        // Create a new user with salted + hashed password
        static boolean createUser(String username, String password) {
            if (userExists(username)) return false; // prevent duplicates
            byte[] salt = new byte[16];
            new SecureRandom().nextBytes(salt);
            String saltHex = hex(salt);
            String hashHex = hex(hash(password, salt));
            appendLine(USERS, username + "," + saltHex + "," + hashHex);
            return true;
        }

        // Verify login credentials by comparing stored hash with computed hash
        static boolean verifyUser(String username, String password) {
            for (String line : readLines(USERS)) {
                String[] parts = line.split(",");
                if (parts.length >= 3 && parts[0].equals(username)) {
                    byte[] salt = unhex(parts[1]);
                    String exp = parts[2];
                    return hex(hash(password, salt)).equals(exp);
                }
            }
            return false;
        }

        // ---------------- Record Management ----------------

        // Returns path of a specific user's BMI record file
        static Path userDataFile(String username) {
            return DATA.resolve(username + "_bmi.csv");
        }

        // Append a new BMI record to user's file (create file with header if new)
        static void appendRecord(String username, Record r) {
            Path f = userDataFile(username);
            boolean exists = Files.exists(f);
            String header = "date,bmi,weightKg,heightCm,age,gender,category,bodyFatPct";
            try {
                if (!exists) Files.writeString(f, header + System.lineSeparator(), StandardCharsets.UTF_8);
                Files.writeString(f, r.toCsv() + System.lineSeparator(), StandardCharsets.UTF_8, StandardOpenOption.APPEND);
            } catch (IOException e) {
                throw new RuntimeException(e);
            }
        }

        // Load all stored BMI records for a user
        static java.util.List<Record> loadRecords(String username) {
            Path f = userDataFile(username);
            if (!Files.exists(f)) return new ArrayList<>();
            java.util.List<String> lines = readLines(f);
            java.util.List<Record> out = new ArrayList<>();
            for (int i = 1; i < lines.size(); i++) { // skip header
                String l = lines.get(i).trim();
                if (l.isEmpty()) continue;
                try {
                    out.add(Record.fromCsv(l));
                } catch (Exception ignored) {
                    // skip malformed lines
                }
            }
            return out;
        }

        // ---------------- Low-level helpers ----------------

        // Append a line of text to a file
        static void appendLine(Path p, String s) {
            try {
                Files.writeString(p, s + System.lineSeparator(), StandardCharsets.UTF_8, StandardOpenOption.APPEND);
            } catch (IOException e) {
                throw new RuntimeException(e);
            }
        }

        // Read all lines from a file
        static List<String> readLines(Path p) {
            try {
                return Files.readAllLines(p, StandardCharsets.UTF_8);
            } catch (IOException e) {
                return new ArrayList<>();
            }
        }

        // Hash password with salt using SHA-256
        static byte[] hash(String password, byte[] salt) {
            try {
                MessageDigest md = MessageDigest.getInstance("SHA-256");
                md.update(salt);
                return md.digest(password.getBytes(StandardCharsets.UTF_8));
            } catch (NoSuchAlgorithmException e) {
                throw new RuntimeException(e);
            }
        }

        // Convert bytes to hex string
        static String hex(byte[] b) {
            StringBuilder sb = new StringBuilder();
            for (byte x : b) sb.append(String.format("%02x", x));
            return sb.toString();
        }

        // Convert hex string back to bytes
        static byte[] unhex(String s) {
            int len = s.length();
            byte[] data = new byte[len / 2];
            for (int i = 0; i < len; i += 2)
                data[i / 2] = (byte) Integer.parseInt(s.substring(i, i + 2), 16);
            return data;
        }
    }

    /**
     * Represents one BMI record entry with details:
     * date, bmi, weight, height, age, gender, category, and body fat %
     */
    static class Record {
        LocalDate date;
        double bmi;
        double weightKg;
        double heightCm;
        int age;
        String gender;
        String category;
        double bodyFatPct;
        static DateTimeFormatter FMT = DateTimeFormatter.ISO_LOCAL_DATE;

        Record(LocalDate d, double bmi, double w, double h, int age, String g, String cat, double fat) {
            this.date = d;
            this.bmi = bmi;
            this.weightKg = w;
            this.heightCm = h;
            this.age = age;
            this.gender = g;
            this.category = cat;
            this.bodyFatPct = fat;
        }

        // Convert record to CSV string format
        String toCsv() {
            return String.join(",",
                    FMT.format(date),
                    String.format(Locale.US, "%.2f", bmi),
                    String.format(Locale.US, "%.2f", weightKg),
                    String.format(Locale.US, "%.1f", heightCm),
                    Integer.toString(age),
                    gender,
                    category,
                    String.format(Locale.US, "%.1f", bodyFatPct)
            );
        }

        // Parse CSV line back into a Record object
        static Record fromCsv(String line) {
            String[] p = line.split(",");
            return new Record(
                    LocalDate.parse(p[0], FMT),
                    Double.parseDouble(p[1]),
                    Double.parseDouble(p[2]),
                    Double.parseDouble(p[3]),
                    Integer.parseInt(p[4]),
                    p[5],
                    p[6],
                    Double.parseDouble(p[7])
            );
        }
    }

    /**
     * Utility to apply a consistent theme to buttons across the app.
     * - Blue background, white text
     * - Hover effect to darken the button
     * - Rounded padding & cursor hand
     */
    static void applyButtonTheme(JButton b) {
        b.setBackground(new Color(52, 152, 219));
        b.setForeground(Color.WHITE);
        b.setFocusPainted(false);
        b.setOpaque(true);
        b.setBorder(BorderFactory.createCompoundBorder(
                BorderFactory.createLineBorder(new Color(41, 128, 185), 1),
                new EmptyBorder(6, 12, 6, 12)
        ));
        b.setCursor(Cursor.getPredefinedCursor(Cursor.HAND_CURSOR));

        // Add hover color effect
        b.addMouseListener(new java.awt.event.MouseAdapter() {
            public void mouseEntered(java.awt.event.MouseEvent evt) {
                b.setBackground(new Color(41, 128, 185));
            }

            public void mouseExited(java.awt.event.MouseEvent evt) {
                b.setBackground(new Color(52, 152, 219));
            }
        });
    }
}
