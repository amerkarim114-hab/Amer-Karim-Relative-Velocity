import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.util.regex.Pattern;

public final class Relative {
    private static final Pattern NUMBER = Pattern.compile("[+-]?(?:[0-9]+(?:\\.[0-9]*)?|\\.[0-9]+)(?:[eE][+-]?[0-9]+)?");

    private static double readNumber(String token) {
        if (!NUMBER.matcher(token).matches()) throw new NumberFormatException("INVALID_INPUT");
        return Double.parseDouble(token);
    }


    private static void require(boolean valid) {
        if (!valid) throw new IllegalArgumentException("INVALID_INPUT");
    }

    private static final double RAD = Math.PI / 180;
    private static double norm(double x) { double r = x % 360; return r < 0 ? r + 360 : r; }
    private static double clean(double x, double scale) { return Math.abs(x) <= scale * 1e-14 ? 0 : x; }

    public static double[] calculate(String mode, double[] v) {
        for (double x : v) require(Double.isFinite(x));
        double[] result;
        if (mode.equals("straight") || mode.equals("shortest")) {
            require(v.length == 3 && v[0] > 0 && v[1] >= 0 && v[2] > 0);
            double swim = v[0], current = v[1], width = v[2];
            if (mode.equals("straight")) {
                if (current >= swim) throw new IllegalArgumentException("NO_STRAIGHT_CROSSING");
                double ratio = current / swim;
                double across = swim * Math.sqrt((1-ratio)*(1+ratio));
                result = new double[] {Math.asin(ratio)/RAD, across, width/across, 0};
            } else {
                double time = width / swim;
                result = new double[] {time, current*time, Math.hypot(swim,current), Math.atan2(current,swim)/RAD};
            }
        } else if (mode.equals("relative") || mode.equals("wind")) {
            require(v.length == 4 && v[0] >= 0 && v[2] >= 0);
            double a1 = norm(v[1])*RAD, a2 = norm(v[3])*RAD;
            double x1 = v[0]*Math.cos(a1), y1 = v[0]*Math.sin(a1);
            double x2 = v[2]*Math.cos(a2), y2 = v[2]*Math.sin(a2);
            boolean subtract = mode.equals("relative");
            double sign = subtract ? -1 : 1, scale = Math.max(v[0],v[2]);
            double x = clean(x1+sign*x2,scale), y = clean(y1+sign*y2,scale);
            double magnitude = Math.hypot(x,y);
            double track = norm(Math.atan2(y,x)/RAD);
            if (track >= 360) track = 0;
            double delta = norm(track-norm(v[1]));
            if (delta > 180) delta -= 360;
            if (subtract) result = magnitude == 0 ? new double[] {x,y,magnitude} : new double[] {x,y,magnitude,track};
            else result = magnitude == 0 ? new double[] {x1,y1,x2,y2,x,y,magnitude} : new double[] {x1,y1,x2,y2,x,y,magnitude,track,delta};
        } else throw new IllegalArgumentException("UNKNOWN_MODE");
        for (double x : result)
            if (!Double.isFinite(x)) throw new IllegalArgumentException("OUT_OF_RANGE");
        return result;
    }

    private static void runLine(String line) {
        if (line.isBlank()) return;
        String[] parts = line.trim().split("\\s+");
        double[] values = new double[parts.length - 1];
        try {
            for (int i = 0; i < values.length; i++) values[i] = readNumber(parts[i + 1]);
            StringBuilder output = new StringBuilder("OK");
            for (double value : calculate(parts[0], values)) output.append(' ').append(value);
            System.out.println(output);
        } catch (NumberFormatException error) {
            System.out.println("ERROR INVALID_INPUT");
        } catch (IllegalArgumentException error) {
            System.out.println("ERROR " + error.getMessage());
        }
    }

    public static void main(String[] args) throws IOException {
        if (args.length > 0) {
            runLine(String.join(" ", args));
        } else {
            BufferedReader reader = new BufferedReader(new InputStreamReader(System.in));
            for (String line; (line = reader.readLine()) != null;) runLine(line);
        }
    }
}
