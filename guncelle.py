import os
import json

# JSON dosyanızın adı
JSON_FILE = 'data.json'
# Görsellerinizin bulunduğu ana klasör
IMAGES_DIR = 'images'

def main():
    existing_descriptions = {}

    # 1. Mevcut data.json varsa oku ve içindeki açıklamaları hafızaya al
    if os.path.exists(JSON_FILE):
        try:
            with open(JSON_FILE, 'r', encoding='utf-8') as f:
                old_data = json.load(f)
                
                # Sınıf -> Tema -> Ürün döngüsü ile açıklamaları sakla
                for class_name, themes in old_data.items():
                    for theme_name, items in themes.items():
                        for item in items:
                            title = item.get('title')
                            desc = item.get('description')
                            if title and desc:
                                existing_descriptions[title] = desc
            print("Mevcut açıklamalar okundu ve hafızaya alındı.")
        except Exception as e:
            print(f"Eski JSON okunurken hata oluştu: {e}")

    new_data = {}

    # 2. Images klasörünü tara ve yeni JSON yapısını oluştur
    if not os.path.exists(IMAGES_DIR):
        print(f"Hata: '{IMAGES_DIR}' klasörü bulunamadı!")
        return

    # Sınıf klasörlerini tara (örn: 9. sınıf, 10.sınıf)
    for class_folder in sorted(os.listdir(IMAGES_DIR)):
        class_path = os.path.join(IMAGES_DIR, class_folder)
        if os.path.isdir(class_path):
            new_data[class_folder] = {}

            # Tema klasörlerini tara (örn: 1.Tema-Geometrik Şekiller)
            for theme_folder in sorted(os.listdir(class_path)):
                theme_path = os.path.join(class_path, theme_folder)
                if os.path.isdir(theme_path):
                    new_data[class_folder][theme_folder] = []

                    # Resim dosyalarını tara
                    for file_name in sorted(os.listdir(theme_path)):
                        if file_name.lower().endswith(('.png', '.jpg', '.jpeg', '.svg', '.webp')):
                            # Dosya adından başlığı çıkar (uzantıyı kaldır)
                            title = os.path.splitext(file_name)[0].replace('_', ' ').strip()
                            img_path = f"{IMAGES_DIR}/{class_folder}/{theme_folder}/{file_name}"

                            # Eğer bu başlığın eski bir açıklaması varsa onu koru, yoksa boş/varsayılan bırak
                            item_data = {
                                "title": title,
                                "img": img_path,
                                "description": existing_descriptions.get(title, "")
                            }

                            new_data[class_folder][theme_folder].append(item_data)

    # 3. Güncellenmiş veriyi data.json dosyasına yaz
    with open(JSON_FILE, 'w', encoding='utf-8') as f:
        json.dump(new_data, f, ensure_ascii=False, indent=4)

    print(f"'{JSON_FILE}' başarıyla güncellendi! Eski açıklamalarınız korundu.")

if __name__ == '__main__':
    main()