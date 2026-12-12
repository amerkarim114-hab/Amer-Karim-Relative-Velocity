#include <algorithm>
#include <cmath>
#include <cstdlib>
#include <iomanip>
#include <iostream>
#include <sstream>
#include <regex>
#include <stdexcept>
#include <string>
#include <vector>

namespace relative {
using Values = std::vector<double>;
constexpr double rad = 3.14159265358979323846 / 180;

double norm(double x) { const double r = std::fmod(x, 360); return r < 0 ? r + 360 : r; }
double clean(double x, double scale) { return std::abs(x) <= scale * 1e-14 ? 0 : x; }

Values calculate(const std::string& mode, const Values& v) {
    const auto need = [](bool valid) {
        if (!valid) throw std::invalid_argument("INVALID_INPUT");
    };
    for (double x : v) need(std::isfinite(x));
    Values result;
    if (mode == "straight" || mode == "shortest") {
        need(v.size() == 3 && v[0] > 0 && v[1] >= 0 && v[2] > 0);
        const double swim = v[0], current = v[1], width = v[2];
        if (mode == "straight") {
            if (current >= swim) throw std::range_error("NO_STRAIGHT_CROSSING");
            const double ratio = current / swim;
            const double across = swim * std::sqrt((1-ratio)*(1+ratio));
            result = {std::asin(ratio)/rad, across, width/across, 0};
        } else {
            const double time = width / swim;
            result = {time, current*time, std::hypot(swim,current), std::atan2(current,swim)/rad};
        }
    } else if (mode == "relative" || mode == "wind") {
        need(v.size() == 4 && v[0] >= 0 && v[2] >= 0);
        const double a1 = norm(v[1])*rad, a2 = norm(v[3])*rad;
        const double x1 = v[0]*std::cos(a1), y1 = v[0]*std::sin(a1);
        const double x2 = v[2]*std::cos(a2), y2 = v[2]*std::sin(a2);
        const bool subtract = mode == "relative";
        const double sign = subtract ? -1 : 1, scale = std::max(v[0],v[2]);
        const double x = clean(x1+sign*x2,scale), y = clean(y1+sign*y2,scale);
        const double magnitude = std::hypot(x,y);
        result = subtract ? Values{x,y,magnitude} : Values{x1,y1,x2,y2,x,y,magnitude};
        if (magnitude > 0) {
            double track = norm(std::atan2(y,x)/rad);
            if (track >= 360) track = 0;
            result.push_back(track);
            if (!subtract) {
                const double delta = norm(track-norm(v[1]));
                result.push_back(delta > 180 ? delta-360 : delta);
            }
        }
    } else throw std::invalid_argument("UNKNOWN_MODE");
    for (double x : result) if (!std::isfinite(x)) throw std::range_error("OUT_OF_RANGE");
    return result;
}
}

void run_line(const std::string& line) {
    std::istringstream stream(line);
    std::string mode, token;
    if (!(stream >> mode)) return;
    relative::Values values;
    static const std::regex number(R"([+-]?(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)(?:[eE][+-]?[0-9]+)?)");
    try {
        while (stream >> token) {
            if (!std::regex_match(token, number)) throw std::invalid_argument("INVALID_INPUT");
            values.push_back(std::strtod(token.c_str(), nullptr));
        }
    } catch (const std::exception&) {
        std::cout << "ERROR INVALID_INPUT\n";
        return;
    }
    try {
        const auto result = relative::calculate(mode, values);
        std::cout << "OK";
        for (double value : result) std::cout << ' ' << std::setprecision(15) << value;
        std::cout << '\n';
    } catch (const std::exception& error) {
        std::cout << "ERROR " << error.what() << '\n';
    }
}

int main(int argc, char* argv[]) {
    if (argc > 1) {
        std::string line = argv[1];
        for (int i = 2; i < argc; ++i) line += std::string(" ") + argv[i];
        run_line(line);
    } else {
        for (std::string line; std::getline(std::cin, line);) run_line(line);
    }
}
