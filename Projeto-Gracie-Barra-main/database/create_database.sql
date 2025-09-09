CREATE USER 'graciebarra'@'%' IDENTIFIED BY 'gracie66@';

GRANT ALL PRIVILEGES ON graciebarra.* TO 'graciebarra'@'%';
FLUSH privileges;