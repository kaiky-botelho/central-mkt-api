const prisma = require('../prisma');

module.exports = {
    async listar(req, res) {
        try {
            if (!req.empresaId) {
                return res.status(400).json({ erro: 'Usuário não vinculado a nenhuma empresa.' });
            }

            const { mes, ano } = req.query;
            const filtro = { empresaId: req.empresaId };

            if (mes && ano) {
                const dataInicio = new Date(ano, mes - 1, 1);
                const dataFim = new Date(ano, mes, 0, 23, 59, 59);
                filtro.dataPlanejada = { gte: dataInicio, lte: dataFim };
            }

            const publicacoes = await prisma.publicacao.findMany({
                where: filtro,
                orderBy: { dataPlanejada: 'asc' },
                include: {
                    autor: { select: { id: true, nome: true } }
                }
            });

            res.json(publicacoes);
        } catch (erro) {
            console.error(erro);
            res.status(500).json({ erro: 'Erro ao buscar publicações.' });
        }
    },

    async criar(req, res) {
        try {
            if (!req.empresaId) {
                return res.status(400).json({ erro: 'Usuário não vinculado a nenhuma empresa.' });
            }

            const { titulo, canal, formato, dataPlanejada, legenda, autorId } = req.body;

            const novaPublicacao = await prisma.publicacao.create({
                data: {
                    titulo,
                    canal,
                    formato,
                    dataPlanejada: new Date(dataPlanejada),
                    legenda,
                    autorId,
                    empresaId: req.empresaId,
                    status: 'AGUARDANDO'
                }
            });

            res.status(201).json(novaPublicacao);
        } catch (erro) {
            console.error(erro);
            res.status(500).json({ erro: 'Erro ao criar publicação.' });
        }
    },

    async publicar(req, res) {
        try {
            if (!req.empresaId) {
                return res.status(400).json({ erro: 'Usuário não vinculado a nenhuma empresa.' });
            }

            const { id } = req.params;
            const { dataPublicacao, urlImagem, linkPublicacao } = req.body;

            const publicacao = await prisma.publicacao.findFirst({
                where: { id, empresaId: req.empresaId }
            });

            if (!publicacao) {
                return res.status(404).json({ erro: 'Publicação não encontrada.' });
            }

            const dataReal = dataPublicacao ? new Date(dataPublicacao) : new Date();
            const limiteDia = new Date(publicacao.dataPlanejada);
            limiteDia.setHours(23, 59, 59, 999);

            const statusCalculado = dataReal <= limiteDia
                ? 'PUBLICADO_NO_PRAZO'
                : 'PUBLICADO_COM_ATRASO';

            const atualizada = await prisma.publicacao.update({
                where: { id },
                data: {
                    dataPublicacao: dataReal,
                    urlImagem: urlImagem || null,
                    linkPublicacao: linkPublicacao || null,
                    status: statusCalculado
                }
            });

            res.json(atualizada);
        } catch (erro) {
            console.error(erro);
            res.status(500).json({ erro: 'Erro ao registrar publicação.' });
        }
    },

    async atualizar(req, res) {
        try {
            if (!req.empresaId) {
                return res.status(400).json({ erro: 'Usuário não vinculado a nenhuma empresa.' });
            }

            const { id } = req.params;
            const { titulo, canal, formato, dataPlanejada, legenda, status } = req.body;

            const existente = await prisma.publicacao.findFirst({
                where: { id, empresaId: req.empresaId }
            });

            if (!existente) {
                return res.status(404).json({ erro: 'Publicação não encontrada.' });
            }

            const atualizada = await prisma.publicacao.update({
                where: { id },
                data: {
                    ...(titulo !== undefined && { titulo }),
                    ...(canal !== undefined && { canal }),
                    ...(formato !== undefined && { formato }),
                    ...(dataPlanejada !== undefined && { dataPlanejada: new Date(dataPlanejada) }),
                    ...(legenda !== undefined && { legenda }),
                    ...(status !== undefined && { status })
                }
            });

            res.json(atualizada);
        } catch (erro) {
            console.error(erro);
            res.status(500).json({ erro: 'Erro ao atualizar publicação.' });
        }
    },

    async excluir(req, res) {
        try {
            if (!req.empresaId) {
                return res.status(400).json({ erro: 'Usuário não vinculado a nenhuma empresa.' });
            }

            const { id } = req.params;

            const existente = await prisma.publicacao.findFirst({
                where: { id, empresaId: req.empresaId }
            });

            if (!existente) {
                return res.status(404).json({ erro: 'Publicação não encontrada.' });
            }

            await prisma.publicacao.delete({ where: { id } });
            res.json({ mensagem: 'Publicação excluída com sucesso.' });
        } catch (erro) {
            console.error(erro);
            res.status(500).json({ erro: 'Erro ao excluir publicação.' });
        }
    }
};