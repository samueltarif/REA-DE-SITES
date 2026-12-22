"""Busca local opcional. Exemplo: python localizar_cad.py "<raiz>" 4GDR-500B"""
from pathlib import Path
import os,re,sys
def localizar(raiz,modelo):
    termo=re.compile(r'(?<![a-z0-9])'+r'[_. -]*'.join(re.escape(x) for x in re.split(r'[_. -]+',modelo))+r'(?![a-z0-9])',re.I)
    for pasta,dirs,files in os.walk(raiz,followlinks=False):
        dirs[:]=[d for d in dirs if d not in {'.git','node_modules','.next','venv'} and not Path(pasta,d).is_symlink()]
        for file in files:
            f=Path(pasta,file)
            if f.suffix.lower() not in ['.stp','.step','.igs','.iges'] or not termo.search(f.stem):continue
            try:
                if f.is_symlink():continue
                with f.open('rb') as src:
                    head=src.read(1024).upper()
                    src.seek(max(0,f.stat().st_size-1024))
                    tail=src.read().upper()
                if b'ISO-10303-21;' in head and b'END-ISO-10303-21;' in tail: state='STEP | marcadores OK'
                elif f.suffix.lower() in ('.igs','.iges') and b'<' not in head:state='IGES | conferir'
                else:state='Arquivo suspeito | descartar ate verificar'
                yield state,str(f)
            except OSError as exc:
                yield 'Leitura indisponivel',str(exc)
if __name__=='__main__':
    if len(sys.argv)!=3 or not Path(sys.argv[1]).is_dir() or not re.fullmatch(r'[a-zA-Z0-9][a-zA-Z0-9. _-]{2,60}',sys.argv[2]):
        raise SystemExit('Informe a pasta e um codigo de pelo menos 3 caracteres.')
    count=0
    for state,path in localizar(*sys.argv[1:]):
        print(state,path,sep=' | ')
        count+=1
    if not count:print('Sem coincidencia pelo nome na pasta acessivel.')
