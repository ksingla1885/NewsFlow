
CREATE USER newspaper_app IDENTIFIED BY newspaper123;

GRANT CREATE SESSION TO newspaper_app;
GRANT CREATE TABLE TO newspaper_app;
GRANT CREATE VIEW TO newspaper_app;
GRANT CREATE SEQUENCE TO newspaper_app;
GRANT CREATE PROCEDURE TO newspaper_app;
GRANT CREATE TRIGGER TO newspaper_app;
GRANT UNLIMITED TABLESPACE TO newspaper_app;

GRANT CONNECT TO newspaper_app;
GRANT RESOURCE TO newspaper_app;