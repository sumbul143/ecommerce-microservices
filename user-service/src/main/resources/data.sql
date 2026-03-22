-- Initialize default roles (assumes hibernat creates the roles table)
INSERT IGNORE INTO roles (id, role_name) VALUES (1, 'USER');
INSERT IGNORE INTO roles (id, role_name) VALUES (2, 'PM');
INSERT IGNORE INTO roles (id, role_name) VALUES (3, 'ADMIN');
