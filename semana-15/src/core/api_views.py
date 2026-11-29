from io import StringIO
from pathlib import Path

from django.apps import apps
from django.conf import settings
from django.core.management import call_command
from django.core.management.base import SystemCheckError
from django.http import Http404
from rest_framework.decorators import api_view
from rest_framework.response import Response


def _contenido(carpeta):
    """Lista los archivos y subcarpetas de primer nivel, sin cachés de Python."""
    elementos = []
    for ruta in sorted(Path(carpeta).iterdir(), key=lambda r: (r.is_file(), r.name)):
        if ruta.name == '__pycache__':
            continue
        elementos.append({'nombre': ruta.name, 'carpeta': ruta.is_dir()})
    return elementos


def _origen(app_config):
    """Clasifica una app: de Django, de un paquete instalado (terceros) o propia del proyecto."""
    if app_config.name.startswith('django.'):
        return 'django'
    if Path(app_config.path).resolve().is_relative_to(Path(settings.BASE_DIR).resolve()):
        return 'propia'
    return 'terceros'


@api_view(['GET'])
def estructura_proyecto(request):
    """Describe el proyecto Django (Semana 13, ejercicio 6). Solo disponible con DEBUG=True."""
    if not settings.DEBUG:
        raise Http404

    salida, errores = StringIO(), StringIO()
    try:
        call_command('check', stdout=salida, stderr=errores)
        check_ok = True
    except SystemCheckError as error:
        errores.write(str(error))
        check_ok = False

    paquete_proyecto = settings.SETTINGS_MODULE.split('.')[0]
    base = Path(settings.BASE_DIR)

    aplicaciones = [
        {
            'nombre': app_config.name,
            'etiqueta': app_config.verbose_name,
            'origen': _origen(app_config),
            'modelos': [modelo.__name__ for modelo in app_config.get_models()],
            'archivos': _contenido(app_config.path) if _origen(app_config) == 'propia' else [],
        }
        for app_config in apps.get_app_configs()
    ]

    return Response({
        'proyecto': {
            'carpeta': base.name,
            'paquete': paquete_proyecto,
            'settings': settings.SETTINGS_MODULE,
            'urls': settings.ROOT_URLCONF,
            'archivos': _contenido(base / paquete_proyecto),
        },
        'installed_apps': settings.INSTALLED_APPS,
        'aplicaciones': aplicaciones,
        'check': {
            'ok': check_ok,
            'salida': (salida.getvalue() + errores.getvalue()).strip(),
        },
    })
