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
