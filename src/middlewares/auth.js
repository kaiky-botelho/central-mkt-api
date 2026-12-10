const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'chave_padrao_desenvolvimento';

function verificarToken(req, res, next) {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
        return res.status(401).json({ erro: 'Token não fornecido' });
    }

    try {
        const decodificado = jwt.verify(token, JWT_SECRET);
        req.usuarioId = decodificado.id;
        req.usuarioPerfil = decodificado.perfil;
        req.empresaId = decodificado.empresaId;
        next();
    } catch (erro) {
        res.status(401).json({ erro: 'Token inválido ou expirado' });
    }
}

module.exports = verificarToken;