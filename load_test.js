const http = require('http');

const postData = JSON.stringify({
  message: "I have a headache and fever for two days.",
  symptoms: "headache, fever",
  currentStep: null,
  messages: []
});

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/api/symptom-checker',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(postData)
  }
};

function makeRequest() {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      res.setEncoding('utf8');
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        resolve(data);
      });
    });

    req.on('error', (e) => {
      reject(e);
    });

    req.write(postData);
    req.end();
  });
}

async function runLoadTest() {
  const concurrency = 10;
  const totalRequests = 100;
  let completed = 0;

  const promises = [];

  for (let i = 0; i < totalRequests; i++) {
    promises.push(makeRequest().then(() => {
      completed++;
      if (completed % concurrency === 0) {
        console.log(completed + ' requests completed');
      }
    }).catch((err) => {
      console.error('Request error:', err);
    }));
    if (promises.length >= concurrency) {
      await Promise.all(promises);
      promises.length = 0;
    }
  }

  // Wait for remaining promises
  await Promise.all(promises);
  console.log('Load test completed');
}

runLoadTest();
