import os
import shutil

# Копируем сборку React в static
react_build = os.path.join('frontend', 'build')
static_dir = os.path.join('staticfiles')

if os.path.exists(react_build):
    # Копируем index.html в templates
    templates_dir = os.path.join('templates')
    os.makedirs(templates_dir, exist_ok=True)
    
    index_src = os.path.join(react_build, 'index.html')
    index_dst = os.path.join(templates_dir, 'index.html')
    shutil.copy2(index_src, index_dst)
    
    print("Static files prepared successfully!")
else:
    print("React build not found. Run 'npm run build' first.")