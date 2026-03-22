-- Initialize all MySQL databases for eCommerce microservices

-- Create databases
CREATE DATABASE IF NOT EXISTS userservice;
CREATE DATABASE IF NOT EXISTS productservice;
CREATE DATABASE IF NOT EXISTS orderservice;
CREATE DATABASE IF NOT EXISTS paymentservice;
CREATE DATABASE IF NOT EXISTS inventoryservice;
CREATE DATABASE IF NOT EXISTS shippingservice;
CREATE DATABASE IF NOT EXISTS favouriteservice;

-- Use userservice database
USE userservice;

CREATE TABLE IF NOT EXISTS roles (
    id bigint not null auto_increment,
    name varchar(60),
    primary key (id)
);

CREATE TABLE IF NOT EXISTS users (
    id bigint not null auto_increment,
    avatar longtext,
    email varchar(255) unique,
    name varchar(255),
    password varchar(255),
    username varchar(255) unique,
    primary key (id)
);

CREATE TABLE IF NOT EXISTS user_role (
    user_id bigint not null,
    role_id bigint not null,
    primary key (user_id, role_id),
    foreign key (role_id) references roles(id),
    foreign key (user_id) references users(id)
);

CREATE TABLE IF NOT EXISTS hibernate_sequence (
    next_val bigint
);

INSERT IGNORE INTO roles (id, name) VALUES
('1', 'ROLE_USER'),
('2', 'ROLE_PM'),
('3', 'ROLE_ADMIN');

-- Use productservice database
USE productservice;

CREATE TABLE IF NOT EXISTS categories (
    category_id INT(11) NOT NULL PRIMARY KEY AUTO_INCREMENT,
    parent_category_id INT(11),
    category_title VARCHAR(255),
    image_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP,
    FOREIGN KEY (parent_category_id) REFERENCES categories(category_id)
);

CREATE TABLE IF NOT EXISTS products (
    product_id INT(11) NOT NULL PRIMARY KEY AUTO_INCREMENT,
    category_id INT(11),
    product_title VARCHAR(255),
    image_url VARCHAR(255),
    sku VARCHAR(255),
    price_unit DECIMAL(10, 2),
    quantity INT(11),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(category_id)
);

INSERT IGNORE INTO categories (category_id, parent_category_id, category_title, image_url, created_at)
VALUES
    (1, NULL, 'Electronics', 'http://hoangtien2k3.com/electronics.jpg', CURRENT_TIMESTAMP),
    (2, NULL, 'Clothing', 'http://hoangtien2k3.com/clothing.jpg', CURRENT_TIMESTAMP),
    (3, 1, 'Laptops', 'http://hoangtien2k3.com/laptops.jpg', CURRENT_TIMESTAMP),
    (4, 1, 'Smartphones', 'http://hoangtien2k3.com/smartphones.jpg', CURRENT_TIMESTAMP),
    (5, 2, 'T-Shirts', 'http://hoangtien2k3.com/tshirts.jpg', CURRENT_TIMESTAMP);

INSERT IGNORE INTO products (product_id, category_id, product_title, image_url, sku, price_unit, quantity, created_at)
VALUES
    (1, 3, 'Laptop Model A', 'http://hoangtien2k3.com/laptopA.jpg', 'SKU001', 999.99, 10, CURRENT_TIMESTAMP),
    (2, 3, 'Laptop Model B', 'http://hoangtien2k3.com/laptopB.jpg', 'SKU002', 1299.99, 5, CURRENT_TIMESTAMP),
    (3, 4, 'Smartphone Model X', 'http://hoangtien2k3.com/smartphoneX.jpg', 'SKU101', 599.99, 20, CURRENT_TIMESTAMP),
    (4, 4, 'Smartphone Model Y', 'http://hoangtien2k3.com/smartphoneY.jpg', 'SKU102', 699.99, 15, CURRENT_TIMESTAMP),
    (5, 5, 'T-Shirt Red', 'http://hoangtien2k3.com/tshirtRed.jpg', 'SKU200', 19.99, 50, CURRENT_TIMESTAMP),
    (6, 5, 'T-Shirt Blue', 'http://hoangtien2k3.com/tshirtBlue.jpg', 'SKU201', 19.99, 30, CURRENT_TIMESTAMP);

-- Use orderservice database
USE orderservice;

CREATE TABLE IF NOT EXISTS carts (
    cart_id INT(11) NOT NULL PRIMARY KEY AUTO_INCREMENT,
    user_id INT(11),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP
);

CREATE TABLE IF NOT EXISTS orders (
    order_id INT(11) NOT NULL PRIMARY KEY AUTO_INCREMENT,
    cart_id INT(11),
    order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    order_desc VARCHAR(255),
    order_fee DECIMAL(10, 2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP,
    FOREIGN KEY (cart_id) REFERENCES carts(cart_id)
);

CREATE TABLE IF NOT EXISTS order_items (
    product_id INT(11) NOT NULL,
    order_id INT(11) NOT NULL,
    ordered_quantity INT(11),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP,
    PRIMARY KEY (product_id, order_id),
    FOREIGN KEY (order_id) REFERENCES orders(order_id)
);

INSERT IGNORE INTO carts (cart_id, user_id, created_at)
VALUES
    (1, 1, CURRENT_TIMESTAMP),
    (2, 2, CURRENT_TIMESTAMP),
    (3, 3, CURRENT_TIMESTAMP);

INSERT IGNORE INTO orders (order_id, cart_id, order_date, order_desc, order_fee, created_at)
VALUES
    (1, 1, CURRENT_TIMESTAMP, 'Order 1', 50.00, CURRENT_TIMESTAMP),
    (2, 2, CURRENT_TIMESTAMP, 'Order 2', 75.50, CURRENT_TIMESTAMP),
    (3, 3, CURRENT_TIMESTAMP, 'Order 3', 120.25, CURRENT_TIMESTAMP);

INSERT IGNORE INTO order_items (product_id, order_id, ordered_quantity, created_at)
VALUES
    (1, 1, 2, CURRENT_TIMESTAMP),
    (1, 2, 1, CURRENT_TIMESTAMP),
    (2, 1, 1, CURRENT_TIMESTAMP),
    (2, 2, 1, CURRENT_TIMESTAMP);

-- Use paymentservice database
USE paymentservice;

CREATE TABLE IF NOT EXISTS payments (
    payment_id INT(11) NOT NULL PRIMARY KEY AUTO_INCREMENT,
    order_id INT(11),
    is_payed BOOLEAN,
    payment_status VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP
);

INSERT IGNORE INTO payments (order_id, is_payed, payment_status)
VALUES
    (1, false, 'IN_PROGRESS'),
    (2, false, 'IN_PROGRESS'),
    (3, false, 'IN_PROGRESS');

-- Use inventoryservice database
USE inventoryservice;

CREATE TABLE IF NOT EXISTS inventory (
    id bigint not null auto_increment,
    productName varchar(255) not null,
    quantity int not null,
    primary key (id)
) ENGINE=InnoDB;

INSERT IGNORE INTO inventory (productName, quantity)
VALUES
    ('Product 1', 100),
    ('Product 2', 150),
    ('Product 3', 200);

-- Use shippingservice database
USE shippingservice;

CREATE TABLE IF NOT EXISTS order_items (
    product_id INT(11) NOT NULL,
    order_id INT(11) NOT NULL,
    ordered_quantity INT(11),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP,
    PRIMARY KEY (product_id, order_id)
);

INSERT IGNORE INTO order_items (product_id, order_id, ordered_quantity, created_at)
VALUES
    (1, 1, 2, CURRENT_TIMESTAMP),
    (1, 2, 1, CURRENT_TIMESTAMP),
    (2, 1, 1, CURRENT_TIMESTAMP);

-- Use favouriteservice database
USE favouriteservice;

CREATE TABLE IF NOT EXISTS favourites (
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    like_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP,
    PRIMARY KEY (user_id, product_id)
);

INSERT IGNORE INTO favourites (user_id, product_id, created_at)
VALUES
    (1, 1, CURRENT_TIMESTAMP),
    (1, 2, CURRENT_TIMESTAMP),
    (2, 2, CURRENT_TIMESTAMP);

-- Create default user accounts for testing
USE userservice;
INSERT IGNORE INTO users (id, username, email, password, name) VALUES
(1, 'admin', 'admin@example.com', 'admin123', 'Admin User'),
(2, 'user1', 'user1@example.com', 'user123', 'Test User 1'),
(3, 'user2', 'user2@example.com', 'user123', 'Test User 2');

INSERT IGNORE INTO user_role (user_id, role_id) VALUES
(1, 3),
(2, 1),
(3, 1);
