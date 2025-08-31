import javax.swing.*;
import java.awt.*;
import java.awt.geom.AffineTransform;
import java.time.Duration;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

class BmiChartPanel extends JPanel {
    private List<BMI_Calculator.Record> data = new ArrayList<>();

    void setData(List<BMI_Calculator.Record> d) {
        this.data = new ArrayList<>(d);
        repaint();
    }

    public BmiChartPanel() {
        setBorder(BorderFactory.createTitledBorder("BMI — last 3 months"));
        setBackground(Color.WHITE);
    }

    @Override
    protected void paintComponent(Graphics g0) {
        super.paintComponent(g0);
        Graphics2D g = (Graphics2D) g0;
        g.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
        Insets in = getInsets();
        int w = getWidth() - in.left - in.right, h = getHeight() - in.top - in.bottom;
        int x0 = in.left + 48, y0 = in.top + 24, x1 = in.left + w - 16, y1 = in.top + h - 48;

        g.setColor(new Color(250, 250, 250));
        g.fillRect(in.left, in.top, w, h);

        // axes
        g.setColor(new Color(220, 220, 220));
        g.drawRect(x0, y0, x1 - x0, y1 - y0);

        if (data.isEmpty()) {
            g.setColor(Color.DARK_GRAY);
            g.drawString("No data yet", x0 + 12, (y0 + y1) / 3);
            g.drawString("Calculate to see trend", x0 + 12, (y0 + y1) / 2);
            return;
        }

        // --- FILTER DATA: keep most recent always, then others ≥10 days apart ---
        List<BMI_Calculator.Record> filtered = new ArrayList<>();
        LocalDate lastAccepted = null;

        for (BMI_Calculator.Record r : data) { // data is descending → iterate forward
            if (lastAccepted == null || ChronoUnit.DAYS.between(r.date, lastAccepted) >= 10) {
                filtered.add(r);
                lastAccepted = r.date;
            }
        }

        // Sort ascending for chart display
        filtered.sort((a, b) -> a.date.compareTo(b.date));

        // Determine Y-axis (BMI) range
        double minB = filtered.stream().mapToDouble(r -> r.bmi).min().orElse(0);
        double maxB = filtered.stream().mapToDouble(r -> r.bmi).max().orElse(0);
        if (minB == maxB) { minB -= 1; maxB += 1; }
        double range = maxB - minB;

        // Determine X-axis (Date) range
        LocalDate minD = filtered.get(0).date;
        LocalDate maxD = filtered.get(filtered.size() - 1).date;
        long days = Math.max(1, Duration.between(minD.atStartOfDay(), maxD.plusDays(1).atStartOfDay()).toDays());

        // grid lines
        g.setColor(new Color(235, 235, 235));
        for (int i = 0; i <= 4; i++) {
            int y = y1 - i * (y1 - y0) / 4;
            g.drawLine(x0, y, x1, y);
        }

        // polyline (trend)
        g.setStroke(new BasicStroke(2f));
        g.setColor(new Color(52, 120, 246));
        int prevX = -1, prevY = -1;
        for (BMI_Calculator.Record r : filtered) {
            long dx = Duration.between(minD.atStartOfDay(), r.date.atStartOfDay()).toDays();
            int x = (int) (x0 + (x1 - x0) * (dx / (double) days));
            int y = (int) (y1 - (y1 - y0) * ((r.bmi - minB) / range));
            if (prevX != -1) g.drawLine(prevX, prevY, x, y);
            g.fillOval(x - 3, y - 3, 6, 6);
            prevX = x;
            prevY = y;
        }

        // y-axis labels
        g.setColor(Color.DARK_GRAY);
        for (int i = 0; i <= 4; i++) {
            double val = minB + i * range / 4.0;
            int y = y1 - i * (y1 - y0) / 4;
            g.drawString(String.format(Locale.US, "%.1f", val), x0 - 44, y + 4);
        }

        // x-axis labels (rotated dates)
        DateTimeFormatter shortFmt = DateTimeFormatter.ofPattern("dd MMM");
        g.setColor(Color.DARK_GRAY);
        int n = filtered.size();
        int step = (n > 12) ? 3 : (n > 6) ? 2 : 1;
        for (int i = 0; i < n; i++) {
            if (i % step != 0 && i != n - 1) continue; // always keep last
            BMI_Calculator.Record r = filtered.get(i);
            long dx = Duration.between(minD.atStartOfDay(), r.date.atStartOfDay()).toDays();
            int x = (int) (x0 + (x1 - x0) * (dx / (double) days));
            String lbl = shortFmt.format(r.date);
            AffineTransform old = g.getTransform();
            double anchorY = y1 + 25;
            g.rotate(-Math.PI / 6.0, x, anchorY);
            g.drawString(lbl, x - (lbl.length() * 3), (int) anchorY);
            g.setTransform(old);
        }
    }
}
