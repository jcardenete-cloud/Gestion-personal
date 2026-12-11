export const ORACLE_TABLES = [
  {
    name: 'UBICACION',
    orderBy: ['REF_UBI'],
    columns: [
      ['REF_UBI', 'NUMBER'], ['A_LUGAR', 'STRING'],
    ],
  },
  {
    name: 'ENCARGOS',
    orderBy: ['CODIGOPR'],
    columns: [
      ['CODIGOPR', 'STRING'], ['NOMBRE', 'STRING'], ['AREA', 'STRING'],
      ['INICIO', 'DATE'], ['FIN', 'DATE'], ['CLIENTE', 'STRING'],
      ['FIN_REAL', 'DATE'], ['PRESUPUESTO', 'NUMBER'],
      ['DESCRIPCION', 'CLOB'], ['INFOR', 'STRING'],
    ],
  },
  {
    name: 'LISTA_PERSONAL',
    orderBy: ['REF_PER'],
    columns: [
      ['REF_PER', 'NUMBER'], ['NOMBRE', 'STRING'], ['APELLIDO1', 'STRING'],
      ['APELLIDO2', 'STRING'], ['PERFIL', 'STRING'], ['BAJA', 'DATE'],
      ['USUARIO', 'STRING'], ['TELEFONO_1', 'STRING'], ['TELEFONO_2', 'STRING'],
      ['ACTIVO', 'STRING'], ['RESP', 'STRING'], ['NIF', 'STRING'],
      ['PLANTILLA', 'STRING'], ['REF_UBI', 'NUMBER'], ['SITUACION', 'STRING'],
      ['INCORPORACION', 'DATE'], ['N_FICHA', 'NUMBER'], ['F_CONTRATO', 'DATE'],
      ['REF_TIT', 'NUMBER'], ['IDEMPLEADO', 'STRING'],
    ],
  },
  {
    name: 'PERSONAL_PROYECTOS',
    orderBy: ['REF_PER', 'CODIGOPR'],
    columns: [
      ['REF_PER', 'NUMBER'], ['CODIGOPR', 'STRING'], ['ALTA', 'DATE'],
      ['BAJA', 'DATE'], ['PORCENTAJE', 'NUMBER'], ['RTP', 'STRING'],
      ['TARIFA', 'NUMBER'],
    ],
  },
  {
    name: 'VACACIONES',
    orderBy: ['ID_VACACION'],
    columns: [
      ['ID_VACACION', 'NUMBER'], ['REF_PER', 'NUMBER'], ['DURACION', 'NUMBER'],
      ['FECHA_DESDE', 'DATE'], ['FECHA_HASTA', 'DATE'],
      ['PARTICION_NUM', 'NUMBER'], ['ORIGEN_FICHERO', 'STRING'],
      ['FECHA_CARGA', 'TIMESTAMP'],
    ],
  },
  {
    name: 'FESTIVOS',
    orderBy: ['ID_FESTIVO'],
    columns: [
      ['ID_FESTIVO', 'NUMBER'], ['YEAR', 'NUMBER'], ['REF_UBI', 'NUMBER'],
      ['FECHA', 'DATE'], ['DESCRIPCION', 'STRING'],
    ],
  },
  {
    name: 'MEDICIONES',
    orderBy: ['ID'],
    columns: [
      ['ID', 'NUMBER'], ['CODIGOPR', 'STRING'], ['ANIO', 'NUMBER'],
      ['MES', 'NUMBER'], ['PERFIL', 'STRING'], ['HORAS', 'NUMBER'],
      ['IMPORTE', 'NUMBER'], ['CREATED_AT', 'TIMESTAMP_TZ'],
    ],
  },
  {
    name: 'PLANIFICACION',
    orderBy: ['ID'],
    columns: [
      ['ID', 'NUMBER'], ['CODIGOPR', 'STRING'], ['ANIO', 'NUMBER'],
      ['MES', 'NUMBER'], ['PERFIL', 'STRING'], ['HORAS', 'NUMBER'],
      ['IMPORTE', 'NUMBER'], ['CREATED_AT', 'TIMESTAMP_TZ'],
    ],
  },
  {
    name: 'PRESUPUESTOS_ENCARGO',
    orderBy: ['CODIGOPR'],
    columns: [
      ['CODIGOPR', 'STRING'], ['ENCARGO_NOMBRE', 'STRING'],
      ['ARCHIVO_ORIGEN', 'STRING'], ['DURACION_MESES', 'NUMBER'],
      ['PARTIDAS', 'JSON_CLOB'], ['TOTAL_DIRECTO', 'NUMBER'],
      ['PORCENTAJE_COSTES_INDIRECTOS', 'NUMBER'], ['COSTES_INDIRECTOS', 'NUMBER'],
      ['PORCENTAJE_GASTOS_GENERALES', 'NUMBER'], ['GASTOS_GENERALES', 'NUMBER'],
      ['TOTAL_PRESUPUESTO', 'NUMBER'], ['FECHA_CARGA', 'TIMESTAMP_TZ'],
    ],
  },
  {
    name: 'CONFIG',
    orderBy: ['HOURS_PER_WEEK', 'HOURS_PER_WEEK_SUMMER'],
    columns: [
      ['HOURS_PER_WEEK', 'NUMBER'], ['HOURS_PER_WEEK_SUMMER', 'NUMBER'],
    ],
  },
  {
    name: 'APP_USUARIOS',
    orderBy: ['ID'],
    columns: [
      ['ID', 'NUMBER'], ['NOMBRE', 'STRING'], ['APELLIDO1', 'STRING'],
      ['APELLIDO2', 'STRING'], ['PERFIL', 'STRING'], ['EMAIL', 'STRING'],
      ['PERSONAL', 'BOOLEAN_NUMBER'], ['PRESENCIA', 'BOOLEAN_NUMBER'],
      ['TERCIO', 'BOOLEAN_NUMBER'],
    ],
  },
];

const DELETE_ORDER = [
  'VACACIONES',
  'FESTIVOS',
  'PERSONAL_PROYECTOS',
  'MEDICIONES',
  'PLANIFICACION',
  'PRESUPUESTOS_ENCARGO',
  'LISTA_PERSONAL',
  'ENCARGOS',
  'UBICACION',
  'APP_USUARIOS',
  'CONFIG',
];

const SEQUENCES = [
  ['SEQ_VACACIONES', 'VACACIONES', 'ID_VACACION'],
  ['SEQ_FESTIVOS', 'FESTIVOS', 'ID_FESTIVO'],
  ['SEQ_MEDICIONES', 'MEDICIONES', 'ID'],
  ['SEQ_PLANIFICACION', 'PLANIFICACION', 'ID'],
  ['SEQ_APP_USUARIOS', 'APP_USUARIOS', 'ID'],
];

const escapeSqlString = (value) => value.replace(/'/g, "''");

const sqlStringTerm = (value, asClob) => {
  let encoded = '';
  let useUnistr = false;

  for (const character of value) {
    const code = character.codePointAt(0);
    if (code > 126 || code === 92) {
      useUnistr = true;
      if (code <= 0xffff) {
        encoded += `\\${code.toString(16).padStart(4, '0')}`;
      } else {
        const scalar = code - 0x10000;
        const highSurrogate = 0xd800 + (scalar >> 10);
        const lowSurrogate = 0xdc00 + (scalar & 0x3ff);
        encoded += `\\${highSurrogate.toString(16)}\\${lowSurrogate.toString(16)}`;
      }
    } else {
      encoded += character;
    }
  }

  const literal = useUnistr
    ? `UNISTR('${escapeSqlString(encoded)}')`
    : `'${escapeSqlString(encoded)}'`;
  return asClob ? `TO_CLOB(${literal})` : literal;
};

const stringExpression = (value, asClob = false) => {
  if (value === null || value === undefined) return 'NULL';
  const text = typeof value === 'string' ? value : JSON.stringify(value);
  if (text === '') return asClob ? 'EMPTY_CLOB()' : "''";

  const terms = [];
  let chunk = '';
  let chunkLength = 0;
  const flushChunk = () => {
    if (!chunk) return;
    terms.push(sqlStringTerm(chunk, asClob));
    chunk = '';
    chunkLength = 0;
  };

  for (const character of text) {
    const code = character.codePointAt(0);
    if (code < 32 || code === 127) {
      flushChunk();
      const characterExpression = `CHR(${code})`;
      terms.push(asClob ? `TO_CLOB(${characterExpression})` : characterExpression);
    } else {
      chunk += character;
      chunkLength += 1;
      if (chunkLength === 500) flushChunk();
    }
  }
  flushChunk();

  return terms.join(' ||\n    ');
};

const numberExpression = (value) => {
  if (value === null || value === undefined || value === '') return 'NULL';
  const text = String(value);
  if (!/^-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?$/.test(text)) {
    throw new Error(`Valor numérico no válido para Oracle: ${text}`);
  }
  return text;
};

const booleanNumberExpression = (value) => {
  if (value === null || value === undefined) return 'NULL';
  if (typeof value === 'boolean') return value ? '1' : '0';
  if (value === 1 || value === 0 || value === '1' || value === '0') return String(value);
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    if (['true', 'yes', 'si', 's', 'y'].includes(normalized)) return '1';
    if (['false', 'no', 'n'].includes(normalized)) return '0';
  }
  throw new Error(`Valor booleano no válido para Oracle: ${String(value)}`);
};

const dateParts = (value, columnName) => {
  const text = value instanceof Date ? value.toISOString() : String(value);
  const match = text.match(
    /^(\d{4}-\d{2}-\d{2})(?:[T ](\d{2}:\d{2}:\d{2})(?:\.(\d+))?(Z|[+-]\d{2}:\d{2})?)?$/
  );
  if (!match) throw new Error(`Fecha no válida en ${columnName}: ${text}`);
  return {
    date: match[1],
    time: match[2] || '00:00:00',
    fraction: (match[3] || '').slice(0, 9).padEnd(9, '0'),
    zone: match[4] === 'Z' ? '+00:00' : (match[4] || '+00:00'),
  };
};

const dateExpression = (value, columnName) => {
  if (value === null || value === undefined || value === '') return 'NULL';
  const { date } = dateParts(value, columnName);
  return `TO_DATE('${date}', 'YYYY-MM-DD')`;
};

const timestampExpression = (value, columnName, withTimeZone) => {
  if (value === null || value === undefined || value === '') return 'NULL';
  const { date, time, fraction, zone } = dateParts(value, columnName);
  if (withTimeZone) {
    return `TO_TIMESTAMP_TZ('${date} ${time}.${fraction} ${zone}', 'YYYY-MM-DD HH24:MI:SS.FF9 TZH:TZM')`;
  }
  return `TO_TIMESTAMP('${date} ${time}.${fraction}', 'YYYY-MM-DD HH24:MI:SS.FF9')`;
};

const valueExpression = (value, type, columnName) => {
  switch (type) {
    case 'NUMBER':
      return numberExpression(value);
    case 'BOOLEAN_NUMBER':
      return booleanNumberExpression(value);
    case 'DATE':
      return dateExpression(value, columnName);
    case 'TIMESTAMP':
      return timestampExpression(value, columnName, false);
    case 'TIMESTAMP_TZ':
      return timestampExpression(value, columnName, true);
    case 'CLOB':
      return stringExpression(value, true);
    case 'JSON_CLOB':
      return stringExpression(value, true);
    default:
      return stringExpression(value);
  }
};

const getSequenceAdjustment = (tableData, sequence, table, column) => {
  const maxId = (tableData[table] || []).reduce((maximum, row) => {
    const value = Number(row[column.toLowerCase()] ?? row[column]);
    return Number.isFinite(value) ? Math.max(maximum, value) : maximum;
  }, 0);

  return `DECLARE
  v_max NUMBER := ${numberExpression(maxId)};
  v_next NUMBER;
  v_step NUMBER;
BEGIN
  IF v_max > 0 THEN
    SELECT ${sequence}.NEXTVAL INTO v_next FROM DUAL;
    IF v_next <= v_max THEN
      v_step := v_max - v_next + 1;
      EXECUTE IMMEDIATE 'ALTER SEQUENCE ${sequence} INCREMENT BY ' || TO_CHAR(v_step, 'FM9999999999999999990');
      SELECT ${sequence}.NEXTVAL INTO v_next FROM DUAL;
    END IF;
    EXECUTE IMMEDIATE 'ALTER SEQUENCE ${sequence} INCREMENT BY 1';
  END IF;
END;
/`;
};

export const buildOracleImportSql = (tableData) => {
  if (!tableData || typeof tableData !== 'object') {
    throw new Error('No se recibieron datos para exportar a Oracle.');
  }

  const lines = [
    '-- Importacion generada desde Gestion Personal.',
    '-- Ejecutar conectado al esquema Oracle creado con oracle_schema.sql.',
    '-- ATENCION: el contenido actual de estas tablas se borrara antes de cargar los datos.',
    'SET DEFINE OFF',
    'SET AUTOCOMMIT OFF',
    'WHENEVER SQLERROR EXIT SQL.SQLCODE ROLLBACK',
    '',
    '-- Avanza las secuencias por encima de los identificadores que se van a importar.',
  ];

  for (const [sequence, table, column] of SEQUENCES) {
    lines.push(getSequenceAdjustment(tableData, sequence, table, column), '');
  }

  lines.push('-- Vacia las tablas destino.');
  for (const tableName of DELETE_ORDER) {
    lines.push(`DELETE FROM ${tableName};`);
  }

  lines.push('', '-- Carga los datos exportados.');
  for (const table of ORACLE_TABLES) {
    const rows = tableData[table.name] || tableData[table.name.toLowerCase()] || [];
    if (!Array.isArray(rows)) {
      throw new Error(`Los datos de ${table.name} no tienen un formato válido.`);
    }

    for (const row of rows) {
      const columns = table.columns.map(([column]) => column);
      const values = table.columns.map(([column, type]) =>
        valueExpression(row[column.toLowerCase()] ?? row[column], type, `${table.name}.${column}`)
      );
      lines.push(
        `INSERT INTO ${table.name} (${columns.join(', ')})`,
        'VALUES (',
        ...values.map((value, index) => `  ${value}${index < values.length - 1 ? ',' : ''}`),
        ');'
      );
    }
  }

  lines.push('', 'COMMIT;', 'PROMPT Importacion Oracle completada.', '');
  return lines.join('\n');
};
