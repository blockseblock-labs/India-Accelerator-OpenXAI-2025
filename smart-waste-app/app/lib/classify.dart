import 'dart:io';
import 'package:tflite_flutter/tflite_flutter.dart';
import 'package:image/image.dart' as img;

Future<String> classifyImage(File imageFile) async {
  final interpreter = await Interpreter.fromAsset('waste_model.tflite');

  // Preprocess image
  var rawImage = img.decodeImage(imageFile.readAsBytesSync())!;
  var resized = img.copyResize(rawImage, width: 224, height: 224);

  var input = List.generate(1, (i) => List.generate(224, (j) => List.generate(224, (k) => List.filled(3, 0.0))));
  for (int x = 0; x < 224; x++) {
    for (int y = 0; y < 224; y++) {
      var pixel = resized.getPixel(x, y);
      input[0][y][x][0] = img.getRed(pixel) / 255.0;
      input[0][y][x][1] = img.getGreen(pixel) / 255.0;
      input[0][y][x][2] = img.getBlue(pixel) / 255.0;
    }
  }

  var output = List.filled(1 * 6, 0.0).reshape([1, 6]); // 6 classes
  interpreter.run(input, output);

  int index = output[0].indexWhere((e) => e == output[0].reduce((a, b) => a > b ? a : b));
  List<String> labels = ["Glass", "Paper", "Cardboard", "Plastic", "Metal", "Trash"];

  return "Detected: ${labels[index]}";
}
