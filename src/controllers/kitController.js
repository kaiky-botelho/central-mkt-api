const prisma = require('../prisma');

module.exports = {
    async criarKit(req, res) {
        try {
            const { nome, itens } = req.body;
            const empresaId = req.empresaId;

            if (!empresaId) {
                return res.status(400).json({ erro: 'Usuário não vinculado a nenhuma empresa.' });
            }

            if (!nome) {
                return res.status(400).json({ erro: 'O nome do kit é obrigatório.' });
            }

            if (!Array.isArray(itens) || itens.length === 0) {
                return res.status(400).json({ erro: 'Informe ao menos um item para compor o kit.' });
            }

            const novoKit = await prisma.kitOnboarding.create({
                data: {
                    nome,
                    empresaId,
                    itens: {
                        create: itens.map((i) => ({
                            itemId: i.itemId,
                            quantidadeNecessaria: Number(i.quantidadeNecessaria) || 1
                        }))
                    }
                },
                include: {
                    itens: {
                        include: { item: true }
                    }
                }
            });

            return res.status(201).json(novoKit);
        } catch (erro) {
            console.error('Erro ao criar kit:', erro);
            return res.status(500).json({ erro: 'Erro interno ao cadastrar kit.' });
        }
    },

    async listarKits(req, res) {
        try {
            const empresaId = req.empresaId;

            if (!empresaId) {
                return res.status(400).json({ erro: 'Usuário não vinculado a nenhuma empresa.' });
            }

            const kits = await prisma.kitOnboarding.findMany({
                where: { empresaId },
                orderBy: { criadoEm: 'desc' },
                include: {
                    itens: {
                        include: {
                            item: {
                                select: { id: true, nome: true, quantidadeEstoque: true }
                            }
                        }
                    },
                    movimentacoes: {
                        orderBy: { criadoEm: 'desc' },
                        take: 5,
                        include: {
                            usuario: { select: { id: true, nome: true } }
                        }
                    }
                }
            });

            return res.json(kits);
        } catch (erro) {
            console.error('Erro ao listar kits:', erro);
            return res.status(500).json({ erro: 'Erro interno ao listar kits.' });
        }
    },

    async montarKit(req, res) {
        try {
            const { id } = req.params;
            const { quantidade } = req.body;
            const empresaId = req.empresaId;
            const usuarioId = req.usuarioId;

            const qtdKits = Number(quantidade);
            if (!qtdKits || qtdKits <= 0) {
                return res.status(400).json({ erro: 'Informe uma quantidade válida maior que zero.' });
            }

            const kit = await prisma.kitOnboarding.findFirst({
                where: { id, empresaId },
                include: {
                    itens: {
                        include: { item: true }
                    }
                }
            });

            if (!kit) {
                return res.status(404).json({ erro: 'Kit não encontrado para esta empresa.' });
            }

            if (kit.itens.length === 0) {
                return res.status(400).json({ erro: 'Este kit não possui itens cadastrados.' });
            }

            const faltantes = [];
            for (const kitItem of kit.itens) {
                const necessario = kitItem.quantidadeNecessaria * qtdKits;
                if (kitItem.item.quantidadeEstoque < necessario) {
                    faltantes.push(
                        `${kitItem.item.nome} (precisa de ${necessario}, disponível: ${kitItem.item.quantidadeEstoque})`
                    );
                }
            }

            if (faltantes.length > 0) {
                return res.status(400).json({
                    erro: 'Estoque insuficiente para montar os kits.',
                    itensFaltantes: faltantes
                });
            }

            const operacoes = kit.itens.map((kitItem) =>
                prisma.itemEstoque.update({
                    where: { id: kitItem.itemId },
                    data: {
                        quantidadeEstoque: {
                            decrement: kitItem.quantidadeNecessaria * qtdKits
                        }
                    }
                })
            );

            operacoes.push(
                prisma.movimentacaoKit.create({
                    data: {
                        quantidade: qtdKits,
                        tipo: 'SAIDA',
                        kitId: id,
                        usuarioId
                    }
                })
            );

            const resultados = await prisma.$transaction(operacoes);
            const movimentacao = resultados[resultados.length - 1];

            return res.json({
                mensagem: `${qtdKits} kit(s) montado(s) com sucesso e itens descontados do estoque.`,
                movimentacao
            });
        } catch (erro) {
            console.error('Erro ao montar kit:', erro);
            return res.status(500).json({ erro: 'Erro interno ao montar kit.' });
        }
    },

    async atualizarKit(req, res) {
        try {
            const { id } = req.params;
            const { nome, itens } = req.body;
            const empresaId = req.empresaId;

            const kit = await prisma.kitOnboarding.findFirst({
                where: { id, empresaId }
            });

            if (!kit) {
                return res.status(404).json({ erro: 'Kit não encontrado para esta empresa.' });
            }

            const kitAtualizado = await prisma.kitOnboarding.update({
                where: { id },
                data: {
                    ...(nome !== undefined && { nome }),
                    ...(Array.isArray(itens) && {
                        itens: {
                            deleteMany: {},
                            create: itens.map((i) => ({
                                itemId: i.itemId,
                                quantidadeNecessaria: Number(i.quantidadeNecessaria) || 1
                            }))
                        }
                    })
                },
                include: {
                    itens: {
                        include: { item: true }
                    }
                }
            });

            return res.json(kitAtualizado);
        } catch (erro) {
            console.error('Erro ao atualizar kit:', erro);
            return res.status(500).json({ erro: 'Erro interno ao atualizar kit.' });
        }
    },

    async excluirKit(req, res) {
        try {
            const { id } = req.params;
            const empresaId = req.empresaId;

            const kit = await prisma.kitOnboarding.findFirst({
                where: { id, empresaId }
            });

            if (!kit) {
                return res.status(404).json({ erro: 'Kit não encontrado para esta empresa.' });
            }

            await prisma.$transaction([
                prisma.movimentacaoKit.deleteMany({ where: { kitId: id } }),
                prisma.kitOnboarding.delete({ where: { id } })
            ]);

            return res.json({ mensagem: 'Kit excluído com sucesso.' });
        } catch (erro) {
            console.error('Erro ao excluir kit:', erro);
            return res.status(500).json({ erro: 'Erro interno ao excluir kit.' });
        }
    }
};