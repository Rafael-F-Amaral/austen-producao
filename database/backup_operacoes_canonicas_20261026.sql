--
-- PostgreSQL database dump
--

\restrict fH6sxCNVnAERjuuoqJE6TKcNu7jbo1r8HGEvyFNVbWEdVqbQxGgORfUDtwp0D8Z

-- Dumped from database version 17.6
-- Dumped by pg_dump version 17.6

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

DROP INDEX IF EXISTS public.idx_operacoes_nome;
ALTER TABLE IF EXISTS ONLY public.operacoes_canonicas DROP CONSTRAINT IF EXISTS operacoes_canonicas_pkey;
ALTER TABLE IF EXISTS ONLY public.operacoes_canonicas DROP CONSTRAINT IF EXISTS operacoes_canonicas_nome_key;
ALTER TABLE IF EXISTS public.operacoes_canonicas ALTER COLUMN id DROP DEFAULT;
DROP SEQUENCE IF EXISTS public.operacoes_canonicas_id_seq;
DROP TABLE IF EXISTS public.operacoes_canonicas;
SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: operacoes_canonicas; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.operacoes_canonicas (
    id bigint NOT NULL,
    codigo text,
    nome text NOT NULL,
    categoria text DEFAULT 'Geral'::text,
    tipo_maquina text DEFAULT 'RETA'::text,
    lider text DEFAULT 'supervisor'::text,
    tipo_processo text DEFAULT 'Costura'::text,
    linha text,
    meta1 numeric DEFAULT 0,
    meta2 numeric DEFAULT 0,
    meta3 numeric DEFAULT 0,
    posto1 numeric DEFAULT 0,
    posto2 numeric DEFAULT 0,
    posto3 numeric DEFAULT 0,
    ativo boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now(),
    operacao_nome text GENERATED ALWAYS AS (nome) STORED,
    categoria_nome text GENERATED ALWAYS AS (categoria) STORED
);


ALTER TABLE public.operacoes_canonicas OWNER TO postgres;

--
-- Name: operacoes_canonicas_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.operacoes_canonicas_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.operacoes_canonicas_id_seq OWNER TO postgres;

--
-- Name: operacoes_canonicas_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.operacoes_canonicas_id_seq OWNED BY public.operacoes_canonicas.id;


--
-- Name: operacoes_canonicas id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.operacoes_canonicas ALTER COLUMN id SET DEFAULT nextval('public.operacoes_canonicas_id_seq'::regclass);


--
-- Data for Name: operacoes_canonicas; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (19, NULL, 'ALMA FRONTAL E TRASEIRA - CITY AIR', 'Forração City Air', 'RETA', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-15 14:02:42.461147+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (20, NULL, 'MONTAGEM DA BORDA - CITY AIR', 'Forração City Air', 'RETA', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-15 14:02:42.461147+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (21, NULL, 'MONTAGEM DO TOPO - CITY AIR', 'Forração City Air', 'RETA', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-15 14:02:42.461147+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (22, NULL, 'OVERLOCK COM ETIQUETA - CITY AIR', 'Forração City Air', 'OVERLOCK', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-15 14:02:42.461147+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (23, NULL, 'PRESPONTO FRONTAL - CITY AIR', 'Forração City Air', 'RETA', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-15 14:02:42.461147+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (24, NULL, 'PRESPONTO TRASEIRO - CITY AIR', 'Forração City Air', 'RETA', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-15 14:02:42.461147+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (25, NULL, 'UNIR BORDA FRONTAL E LATERAL - CITY AIR', 'Forração City Air', 'RETA', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-15 14:02:42.461147+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (26, NULL, 'UNIR LAPELA NO TOPO - CITY AIR', 'Forração City Air', 'RETA', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-15 14:02:42.461147+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (27, NULL, 'UNIR TECIDO FRONTAL COM TRASEIRO - CITY AIR', 'Forração City Air', 'RETA', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-15 14:02:42.461147+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (28, NULL, 'VIÉS - CITY AIR', 'Forração City Air', 'RETA', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-15 14:02:42.461147+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (29, NULL, 'VIÉS NA FORRAÇÃO - CITY AIR', 'Forração City Air', 'RETA', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-15 14:02:42.461147+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (30, NULL, 'VIÉS NO TOPO - CITY AIR', 'Forração City Air', 'RETA', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-15 14:02:42.461147+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (31, NULL, 'FECHAMENTO DE ORELHA - CITY AIR', 'Orelha City Air', 'TRANSPORTE', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-15 14:02:42.461147+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (32, NULL, 'TIRA - CITY AIR', 'Orelha City Air', 'RETA', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-15 14:02:42.461147+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (33, NULL, 'VELCRO NA ORELHA - CITY AIR', 'Orelha City Air', 'RETA', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-15 14:02:42.461147+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (34, NULL, 'VEZINHO NA ORELHA - CITY AIR', 'Orelha City Air', 'RETA', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-15 14:02:42.461147+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (35, NULL, 'VIÉS NO VELCRO - CITY AIR', 'Orelha City Air', 'TRANSPORTE', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-15 14:02:42.461147+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (37, NULL, 'MONTAGEM DA GUARNIÇÃO', 'Guarnição City Air', 'RETA/TRANSPORTE', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-15 14:02:42.461147+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (39, NULL, 'ALMA NA BAVETE', 'Bavete City', 'RETA', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-15 14:02:42.461147+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (40, NULL, 'VIÉS VERMELHO NA BAVETE CITY', 'Bavete City', 'TRANSPORTE', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-15 14:02:42.461147+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (41, NULL, 'ALMA NA NUQUEIRA', 'Nuqueira City Air', 'TRANSPORTE', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-15 14:02:42.461147+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (42, NULL, 'VIÉS PRETO DA NUQUEIRA', 'Nuqueira City Air', 'TRANSPORTE', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-15 14:02:42.461147+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (43, NULL, 'FECHAMENTO DA NUQUEIRA', 'Nuqueira City Air', 'RETA', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-15 14:02:42.461147+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (2, NULL, 'Montagem da Forração', 'Forração City', 'GALONEIRA', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-15 14:02:42.461147+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (3, NULL, 'Overlock da Forração', 'Forração City', 'OVERLOCK', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-15 14:02:42.461147+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (4, NULL, 'Presponto tecido frontal', 'Forração City', 'RETA', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-15 14:02:42.461147+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (5, NULL, 'Presponto tecido trazeiro', 'Forração City', 'RETA', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-15 14:02:42.461147+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (6, NULL, 'Unir borda frontal + trazeira + retocesso', 'Forração City', 'RETA', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-15 14:02:42.461147+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (7, NULL, 'Unir tecido frontal com trazeiro', 'Forração City', 'RETA', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-15 14:02:42.461147+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (8, NULL, 'Costurar cobertura na alma', 'Orelha City', 'RETA', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-15 14:02:42.461147+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (9, NULL, 'Fechamento da orelha', 'Orelha City', 'TRANSPORTE/RETA', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-15 14:02:42.461147+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (10, NULL, 'Overlock Cobertura da Alma', 'Orelha City', 'OVERLOCK', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-15 14:02:42.461147+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (11, NULL, 'Overlock de orelhas', 'Orelha City', 'OVERLOCK', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-15 14:02:42.461147+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (12, NULL, 'Overlock de tiras', 'Orelha City', 'OVERLOCK', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-15 14:02:42.461147+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (13, NULL, 'Presponto no detalhe', 'Orelha City', 'RETA', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-15 14:02:42.461147+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (14, NULL, 'Unir acabamento no detalhe', 'Orelha City', 'RETA', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-15 14:02:42.461147+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (15, NULL, 'Unir detalhe no "V"', 'Orelha City', 'RETA', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-15 14:02:42.461147+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (16, NULL, 'Unir orelha na alma', 'Orelha City', 'TRANSPORTE/RETA', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-15 14:02:42.461147+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (17, NULL, 'Unir tiras da orelha', 'Orelha City', 'RETA', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-15 14:02:42.461147+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (18, NULL, 'Unir tiras no "V"', 'Orelha City', 'RETA', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-15 14:02:42.461147+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (44, NULL, 'PRESPONTO DA NUQUEIRA', 'Nuqueira City Air', 'RETA', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-15 14:02:42.461147+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (45, NULL, 'UNIÃO DA NUQUEIRA', 'Nuqueira City Air', 'RETA', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-15 14:02:42.461147+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (46, NULL, 'VIÉS VERMELHO DA NUQUEIRA', 'Nuqueira City Air', 'TRANSPORTE', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-15 14:02:42.461147+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (47, NULL, 'MONTAGEM DE SAQUETO', 'Saqueto', 'RETA', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-15 14:02:42.461147+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (49, NULL, 'CAPA DA CINTA - CITY AIR', 'Capa da Cinta City', 'RETA', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-15 14:02:42.461147+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (50, NULL, 'Etiqueta Capa da Cinta - City', 'Capa da Cinta City', 'RETA', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-15 14:02:42.461147+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (1, NULL, 'Costurar alma frontal + trazeira', 'Forração City', 'RETA', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-15 14:02:42.461147+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (94, NULL, 'Costura guarnição com etiqueta', 'Guarnição City Air', 'RETA', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-16 11:08:24.42856+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (97, NULL, 'Vies na Guarnição', 'Guarnição City Air', 'MAQ. BRAÇO', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-16 11:08:25.339517+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (107, 'GU1', 'Costura e etiqueta na guarnição', 'Geral', 'RETA', 'supervisor', 'Costura', 'Guarnição City air', 0, 0, 0, 0, 0, 0, true, '2026-10-14 17:51:03.528861+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (108, 'GU3', 'Costura de viés da guarnição', 'Geral', 'RETA', 'supervisor', 'Costura', 'Guarnição City air', 0, 0, 0, 0, 0, 0, true, '2026-10-14 17:51:03.528861+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (111, 'A5', 'Costurar bordas - City air', 'Geral', 'RETA', 'supervisor', 'Costura', 'Forração City Air', 0, 0, 0, 0, 0, 0, true, '2026-10-14 17:51:03.528861+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (113, 'A7', 'Fechamento da lateral + etiqueta - City air', 'Geral', 'RETA', 'supervisor', 'Costura', 'Forração City Air', 0, 0, 0, 0, 0, 0, true, '2026-10-14 17:51:03.528861+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (120, NULL, 'Costurar e colar base da orelha Eagle', 'Geral', 'RETA', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-14 17:51:03.626537+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (121, NULL, 'Costurar e colar base da orelha Eagle SV', 'Geral', 'RETA', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-14 17:51:03.626537+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (122, NULL, 'Costurar e colar base da orelha Draken', 'Geral', 'RETA', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-14 17:51:03.626537+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (129, NULL, 'Costurar alma na bavete Draken', 'Geral', 'RETA', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-14 17:51:03.626537+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (130, NULL, 'Costurar Espuma e corino da capa da cinta City', 'Geral', 'RETA', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-14 17:51:03.626537+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (131, NULL, 'Costurar Espuma e corino da capa da cinta Draken', 'Geral', 'RETA', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-14 17:51:03.626537+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (133, NULL, 'Costurar etiqueta no corino Draken', 'Geral', 'RETA', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-14 17:51:03.626537+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (138, NULL, 'Costurar tecido na alma da nuqueira do Draken', 'Geral', 'RETA', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-14 17:51:03.626537+00');
INSERT INTO public.operacoes_canonicas (id, codigo, nome, categoria, tipo_maquina, lider, tipo_processo, linha, meta1, meta2, meta3, posto1, posto2, posto3, ativo, created_at) VALUES (139, NULL, 'Costurar tecido na alma da nuqueira do Eagle', 'Geral', 'RETA', 'supervisor', 'Costura', NULL, 0, 0, 0, 0, 0, 0, true, '2026-10-14 17:51:03.626537+00');


--
-- Name: operacoes_canonicas_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.operacoes_canonicas_id_seq', 154, true);


--
-- Name: operacoes_canonicas operacoes_canonicas_nome_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.operacoes_canonicas
    ADD CONSTRAINT operacoes_canonicas_nome_key UNIQUE (nome);


--
-- Name: operacoes_canonicas operacoes_canonicas_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.operacoes_canonicas
    ADD CONSTRAINT operacoes_canonicas_pkey PRIMARY KEY (id);


--
-- Name: idx_operacoes_nome; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_operacoes_nome ON public.operacoes_canonicas USING btree (upper(TRIM(BOTH FROM nome)));


--
-- Name: TABLE operacoes_canonicas; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.operacoes_canonicas TO anon;
GRANT ALL ON TABLE public.operacoes_canonicas TO authenticated;
GRANT ALL ON TABLE public.operacoes_canonicas TO service_role;


--
-- Name: SEQUENCE operacoes_canonicas_id_seq; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON SEQUENCE public.operacoes_canonicas_id_seq TO anon;
GRANT ALL ON SEQUENCE public.operacoes_canonicas_id_seq TO authenticated;
GRANT ALL ON SEQUENCE public.operacoes_canonicas_id_seq TO service_role;


--
-- PostgreSQL database dump complete
--

\unrestrict fH6sxCNVnAERjuuoqJE6TKcNu7jbo1r8HGEvyFNVbWEdVqbQxGgORfUDtwp0D8Z

