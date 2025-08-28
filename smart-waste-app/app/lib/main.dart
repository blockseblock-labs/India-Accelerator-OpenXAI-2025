import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'dart:io';
import 'classify.dart';

void main() {
  runApp(WasteApp());
}

class WasteApp extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Smart Waste Segregator',
      theme: ThemeData(primarySwatch: Colors.green),
      home: WasteHome(),
    );
  }
}

class WasteHome extends StatefulWidget {
  @override
  _WasteHomeState createState() => _WasteHomeState();
}

class _WasteHomeState extends State<WasteHome> {
  File? _image;
  String _result = "";

  Future<void> _pickImage() async {
    final picker = ImagePicker();
    final pickedFile = await picker.pickImage(source: ImageSource.camera);
    if (pickedFile != null) {
      File img = File(pickedFile.path);
      String prediction = await classifyImage(img);
      setState(() {
        _image = img;
        _result = prediction;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text("Smart Waste Segregator")),
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            _image == null ? Text("Take a photo of waste") : Image.file(_image!),
            SizedBox(height: 20),
            Text(_result, style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
            SizedBox(height: 20),
            ElevatedButton(onPressed: _pickImage, child: Text("Capture Waste")),
          ],
        ),
      ),
    );
  }
}
