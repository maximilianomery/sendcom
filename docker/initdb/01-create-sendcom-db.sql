-- Crea la base de datos del backend Express (sendcom_db) si no existe.
-- Se ejecuta automaticamente la primera vez que arranca el contenedor de PostgreSQL.
SELECT 'CREATE DATABASE sendcom_db'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'sendcom_db')\gexec
