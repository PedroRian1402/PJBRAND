USE pjbrand;

-- =========================================
-- CATEGORIAS INICIAIS
-- =========================================

INSERT INTO categories (nome, descricao) VALUES
('Cães', 'Produtos destinados a cães.'),
('Gatos', 'Produtos destinados a gatos.'),
('Alimentação', 'Ração, comida húmida e snacks.'),
('Brinquedos', 'Brinquedos e acessórios para animais.'),
('Higiene', 'Produtos de higiene e cuidados.'),
('Acessórios', 'Coleiras, trelas, camas e outros acessórios.');

-- =========================================
-- PRODUTOS DE DEMONSTRAÇÃO
-- =========================================

INSERT INTO products
(categoria_id, nome, descricao, preco, imagem, stock, ativo)
VALUES

-- Cães (categoria_id = 1)
(1, 'Ração Premium para Cães 3kg',
 'Ração equilibrada para cães adultos.',
 18.99, NULL, 25, TRUE),

(1, 'Coleira Ajustável para Cães',
 'Coleira confortável e resistente.',
 9.50, NULL, 30, TRUE),

-- Gatos (categoria_id = 2)
(2, 'Ração para Gatos 2kg',
 'Alimento completo para gatos adultos.',
 14.99, NULL, 20, TRUE),

(2, 'Arranhador para Gatos',
 'Arranhador para manter as unhas do gato saudáveis.',
 24.90, NULL, 12, TRUE),

-- Alimentação (categoria_id = 3)
(3, 'Snacks Dentários',
 'Snacks para ajudar na higiene oral dos animais.',
 5.99, NULL, 40, TRUE),

-- Brinquedos (categoria_id = 4)
(4, 'Bola Interativa',
 'Brinquedo para estimular a atividade física.',
 7.50, NULL, 35, TRUE),

(4, 'Rato de Brinquedo para Gatos',
 'Brinquedo leve para estimular o instinto de caça.',
 3.99, NULL, 50, TRUE),

-- Higiene (categoria_id = 5)
(5, 'Champô para Animais',
 'Champô suave para cães e gatos.',
 8.99, NULL, 18, TRUE),

-- Acessórios (categoria_id = 6)
(6, 'Cama Confortável para Animais',
 'Cama macia para cães e gatos.',
 29.90, NULL, 10, TRUE);