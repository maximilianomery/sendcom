const http = require('http');

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/auth/registro',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  }
};

const data = JSON.stringify({
  nombre: 'Carlos Lopez',
  email: 'carlos@test.com',
  contraseña: 'Test1234',
  confirmarContraseña: 'Test1234'
});

console.log('\n🧪 Probando flujo de registro...\n');
console.log('📤 Enviando datos:');
console.log(JSON.parse(data));
console.log('');

const req = http.request(options, (res) => {
  let body = '';

  res.on('data', (chunk) => {
    body += chunk;
  });

  res.on('end', () => {
    console.log(`📥 Respuesta (Status: ${res.statusCode}):`);
    try {
      console.log(JSON.stringify(JSON.parse(body), null, 2));
      
      if (res.statusCode === 201) {
        console.log('\n✅ Registro exitoso!\n');
      } else {
        console.log('\n⚠️  Respuesta con status ' + res.statusCode + '\n');
      }
    } catch (e) {
      console.log(body);
    }
  });
});

req.on('error', (error) => {
  console.error('❌ Error:', error);
});

req.write(data);
req.end();
