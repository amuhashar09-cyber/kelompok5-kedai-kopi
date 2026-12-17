const fs = require('fs');
const {
  S3Client,
  PutObjectCommand,
  ListObjectsV2Command,
  GetObjectCommand,
} = require('@aws-sdk/client-s3');

function bacaKredensial(envName, fileEnvName) {
  const filePath = process.env[fileEnvName];
  if (filePath && fs.existsSync(filePath)) {
    return fs.readFileSync(filePath, 'utf8').trim();
  }
  return process.env[envName];
}

const s3 = new S3Client({
  endpoint: process.env.AWS_ENDPOINT || 'http://rustfs:9000',
  region: process.env.AWS_REGION || process.env.AWS_DEFAULT_REGION || 'us-east-1',
  forcePathStyle: process.env.AWS_USE_PATH_STYLE_ENDPOINT !== 'false',
  credentials: {
    accessKeyId: bacaKredensial('AWS_ACCESS_KEY_ID', 'AWS_ACCESS_KEY_FILE'),
    secretAccessKey: bacaKredensial('AWS_SECRET_ACCESS_KEY', 'AWS_SECRET_KEY_FILE'),
  },
});

const BUCKET = process.env.AWS_BUCKET || 'kopi-nota';

async function simpan(key, body, type) {
  await s3.send(new PutObjectCommand({ Bucket: BUCKET, Key: key, Body: body, ContentType: type }));
}

async function daftar(prefix) {
  const r = await s3.send(new ListObjectsV2Command({ Bucket: BUCKET, Prefix: prefix }));
  return (r.Contents || []).sort((a, b) => b.LastModified - a.LastModified);
}

async function ambil(key) {
  return s3.send(new GetObjectCommand({ Bucket: BUCKET, Key: key }));
}

module.exports = { simpan, daftar, ambil, BUCKET };
