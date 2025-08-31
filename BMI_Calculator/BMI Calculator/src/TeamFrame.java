import javax.swing.*;
import javax.swing.border.EmptyBorder;
import java.awt.*;

// Frame to display team member details in a nice grid layout
class TeamFrame extends JFrame {
    TeamFrame() {
        super("Team Members");
        setSize(760, 480);
        setLocationRelativeTo(null);
        setLayout(new BorderLayout());
        getContentPane().setBackground(new Color(245, 250, 255));

        // --- Top section: Back button to close the window ---
        JButton back = new JButton("← Back");
        BMI_Calculator.applyButtonTheme(back); // apply common styling
        JPanel top = new JPanel(new FlowLayout(FlowLayout.RIGHT));
        top.setOpaque(false);
        top.add(back);
        add(top, BorderLayout.NORTH);

        // --- Center: Grid containing team member cards ---
        JPanel grid = new JPanel(new GridLayout(2, 2, 20, 20)); // 2x2 grid
        grid.setBorder(new EmptyBorder(20, 30, 20, 30));
        grid.setOpaque(false);

        // Add individual team member info cards
        grid.add(teamCard("Bhavya", "Lead Developer / Tester", "Roll Number - COE 25 1086", "Mobile Number - 9588164513"));
        grid.add(teamCard("Chandani Thakur", "Developer / Analyst", "Roll Number - COE 25 1481", "Mobile Number - 6005602957"));
        grid.add(teamCard("Avleen Garg", "File Handling Expert", "Roll Number - COE 25 1077", "Mobile Number - 7988590644"));
        grid.add(teamCard("Chirag", "UI Designer & Developer", "Roll Number - COE 25 1098", "Mobile Number - 9896170195"));

        add(grid, BorderLayout.CENTER);

        // Action: close the frame when back button is clicked
        back.addActionListener(e -> dispose());
    }

    // Utility method to create a "card" for each team member
    private JPanel teamCard(String name, String role, String roll, String mob) {
        JPanel p = new JPanel();
        p.setLayout(new BoxLayout(p, BoxLayout.Y_AXIS)); // vertical stacking
        p.setBorder(BorderFactory.createCompoundBorder(
                BorderFactory.createLineBorder(new Color(200, 220, 255), 2), // outer border
                new EmptyBorder(12, 12, 12, 12) // padding inside
        ));
        p.setBackground(Color.WHITE);

        // Labels for details
        JLabel n = new JLabel(name);
        n.setFont(n.getFont().deriveFont(Font.BOLD, 16f));
        n.setAlignmentX(Component.CENTER_ALIGNMENT);

        JLabel r = new JLabel(role);
        r.setAlignmentX(Component.CENTER_ALIGNMENT);

        JLabel rr = new JLabel(roll);
        rr.setAlignmentX(Component.CENTER_ALIGNMENT);

        JLabel m = new JLabel(mob);
        m.setAlignmentX(Component.CENTER_ALIGNMENT);

        // Add labels with spacing between them
        p.add(Box.createVerticalGlue());
        p.add(n); p.add(Box.createRigidArea(new Dimension(0,6)));
        p.add(r); p.add(Box.createRigidArea(new Dimension(0,6)));
        p.add(rr); p.add(Box.createRigidArea(new Dimension(0,6)));
        p.add(m);
        p.add(Box.createVerticalGlue());

        return p;
    }
}
