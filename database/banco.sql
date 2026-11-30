-- ==========================================
-- FIT7 - BANCO DE DADOS
-- PostgreSQL / SUPABASE
-- ==========================================

create extension if not exists pgcrypto;

-- ==========================================
-- 1. PERFIS DOS USUARIOS
-- ==========================================

create table public.usuarios (
    id uuid primary key references auth.users(id)
        on delete cascade,
    nome text not null,
    cpf varchar(11) not null unique,
    email text not null,
    telefone text,
    criado_em timestamptz default now()
);

-- ==========================================
-- 2. PRODUTOS
-- ==========================================

create table public.produtos (
    id uuid primary key default gen_random_uuid(),
    nome text not null,
    descricao text not null,
    ingredientes text not null,
    preco numeric(10,2) not null check (preco >= 0),
    imagem text,
    categoria text,
    disponivel boolean default true,
    criado_em timestamptz default now()
);

-- ==========================================
-- 3. PEDIDOS
-- ==========================================

create table public.pedidos (
    id uuid primary key default gen_random_uuid(),
    usuario_id uuid not null references public.usuarios(id),
    nome_cliente text not null,
    telefone text not null,
    endereco text not null,
    complemento text,
    observacao text,
    valor_total numeric(10,2) not null,
    status text not null default 'Recebido'
        check (status in (
            'Recebido',
            'Em preparo',
            'Enviado',
            'Entregue',
            'Cancelado'
        )),
    criado_em timestamptz default now()
);

-- ==========================================
-- 4. ITENS DOS PEDIDOS
-- ==========================================

create table public.itens_pedido (
    id uuid primary key default gen_random_uuid(),
    pedido_id uuid not null references public.pedidos(id)
        on delete cascade,
    produto_id uuid not null references public.produtos(id),
    nome_produto text not null,
    quantidade integer not null check (quantidade > 0),
    preco_unitario numeric(10,2) not null,
    subtotal numeric(10,2) not null
);

-- ==========================================
-- 5. CADASTRO AUTOMATICO DO PERFIL
-- ==========================================

create or replace function public.criar_perfil_usuario()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
    insert into public.usuarios (
        id, nome, cpf, email, telefone
    )
    values (
        new.id,
        new.raw_user_meta_data ->> 'nome',
        new.raw_user_meta_data ->> 'cpf',
        new.raw_user_meta_data ->> 'email_contato',
        new.raw_user_meta_data ->> 'telefone'
    );

    return new;
end;
$$;

create trigger ao_criar_usuario
after insert on auth.users
for each row execute procedure public.criar_perfil_usuario();

-- ==========================================
-- 6. SEGURANCA RLS
-- ==========================================

alter table public.usuarios enable row level security;
alter table public.produtos enable row level security;
alter table public.pedidos enable row level security;
alter table public.itens_pedido enable row level security;

-- Produtos disponíveis podem ser consultados publicamente.

create policy "Produtos disponiveis publicos"
on public.produtos
for select
to anon, authenticated
using (disponivel = true);

-- Cada usuario acessa somente seu perfil.

create policy "Consultar proprio perfil"
on public.usuarios
for select
to authenticated
using (auth.uid() = id);

create policy "Atualizar proprio perfil"
on public.usuarios
for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

-- Cada usuario consulta somente seus pedidos.

create policy "Consultar proprios pedidos"
on public.pedidos
for select
to authenticated
using (auth.uid() = usuario_id);

-- Cada usuario consulta os itens de seus pedidos.

create policy "Consultar itens proprios"
on public.itens_pedido
for select
to authenticated
using (
    exists (
        select 1
        from public.pedidos p
        where p.id = itens_pedido.pedido_id
          and p.usuario_id = auth.uid()
    )
);

-- ==========================================
-- 7. FUNCAO SEGURA PARA FINALIZAR PEDIDO
-- O preco e calculado pelo banco, nunca pelo navegador.
-- ==========================================

create or replace function public.finalizar_pedido(
    p_nome text,
    p_telefone text,
    p_endereco text,
    p_complemento text,
    p_observacao text,
    p_itens jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_usuario uuid;
    v_pedido uuid;
    v_total numeric(10,2) := 0;
    v_item jsonb;
    v_produto public.produtos%rowtype;
    v_quantidade integer;
begin
    v_usuario := auth.uid();

    if v_usuario is null then
        raise exception 'Usuario nao autenticado';
    end if;

    if coalesce(trim(p_nome), '') = ''
       or coalesce(trim(p_telefone), '') = ''
       or coalesce(trim(p_endereco), '') = '' then
        raise exception 'Preencha os dados obrigatorios';
    end if;

    if jsonb_typeof(p_itens) <> 'array'
       or jsonb_array_length(p_itens) = 0 then
        raise exception 'O pedido esta vazio';
    end if;

    if jsonb_array_length(p_itens) > 50 then
        raise exception 'Quantidade de itens excedida';
    end if;

    -- Calcula o total consultando os precos oficiais.

    for v_item in
        select value from jsonb_array_elements(p_itens)
    loop
        if (v_item ->> 'quantidade') !~ '^[0-9]+$'
           or (v_item ->> 'produto_id') is null then
            raise exception 'Item invalido';
        end if;

        v_quantidade := (v_item ->> 'quantidade')::integer;

        if v_quantidade < 1 or v_quantidade > 20 then
            raise exception 'Quantidade invalida';
        end if;

        select * into v_produto
        from public.produtos
        where id = (v_item ->> 'produto_id')::uuid
          and disponivel = true;

        if not found then
            raise exception 'Produto indisponivel';
        end if;

        v_total := v_total +
            (v_produto.preco * v_quantidade);
    end loop;

    insert into public.pedidos (
        usuario_id,
        nome_cliente,
        telefone,
        endereco,
        complemento,
        observacao,
        valor_total
    )
    values (
        v_usuario,
        trim(p_nome),
        trim(p_telefone),
        trim(p_endereco),
        p_complemento,
        p_observacao,
        v_total
    )
    returning id into v_pedido;

    -- Registra cada produto do pedido.

    for v_item in
        select value from jsonb_array_elements(p_itens)
    loop
        v_quantidade := (v_item ->> 'quantidade')::integer;

        select * into v_produto
        from public.produtos
        where id = (v_item ->> 'produto_id')::uuid
          and disponivel = true;

        insert into public.itens_pedido (
            pedido_id,
            produto_id,
            nome_produto,
            quantidade,
            preco_unitario,
            subtotal
        )
        values (
            v_pedido,
            v_produto.id,
            v_produto.nome,
            v_quantidade,
            v_produto.preco,
            v_produto.preco * v_quantidade
        );
    end loop;

    return v_pedido;
end;
$$;

revoke all on function public.finalizar_pedido(
    text, text, text, text, text, jsonb
) from public, anon;

grant execute on function public.finalizar_pedido(
    text, text, text, text, text, jsonb
) to authenticated;

-- ==========================================
-- 8. PRODUTOS INICIAIS
-- ==========================================

insert into public.produtos
(nome, descricao, ingredientes, preco, imagem, categoria)
values
(
    'Frango com Batata Doce',
    'A classica dieta do atleta de forma saborosa.',
    'Frango grelhado, batata doce, brocolis, alho e cebola.',
    18.90,
    'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop',
    'Ganho de Massa'
),
(
    'Patinho com Mandioca',
    'Carne magra com pure rustico.',
    'Patinho moido, mandioca, cenoura e temperos naturais.',
    22.50,
    'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop',
    'Low Carb'
),
(
    'Salmao ao Forno',
    'Rico em omega 3 e proteinas.',
    'Salmao, legumes variados, azeite e ervas.',
    28.90,
    'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=400&h=300&fit=crop',
    'Ganho de Massa'
),
(
    'Escondidinho Vegano',
    'Carne de soja e cabotia.',
    'Proteina de soja, abobora cabotia e temperos.',
    19.90,
    'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=400&h=300&fit=crop',
    'Vegano'
);

-- ==========================================
-- 9. CANCELAMENTO SEGURO PELO PROPRIO CLIENTE
-- O cliente só pode cancelar pedidos ainda recebidos.
-- ==========================================

create or replace function public.cancelar_pedido_usuario(p_pedido_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_atualizado integer;
begin
    if auth.uid() is null then
        raise exception 'Usuario nao autenticado';
    end if;

    update public.pedidos
       set status = 'Cancelado'
     where id = p_pedido_id
       and usuario_id = auth.uid()
       and status = 'Recebido';

    get diagnostics v_atualizado = row_count;
    return v_atualizado = 1;
end;
$$;

revoke all on function public.cancelar_pedido_usuario(uuid) from public, anon;
grant execute on function public.cancelar_pedido_usuario(uuid) to authenticated;

-- ==========================================
-- FIM DO BANCO FIT7
-- ==========================================

-- Permissões necessárias para o acesso pela API REST.

grant usage on schema public to anon, authenticated;

grant select on public.produtos
to anon, authenticated;

grant select, update on public.usuarios
to authenticated;

grant select on public.pedidos
to authenticated;

grant select on public.itens_pedido
to authenticated;
