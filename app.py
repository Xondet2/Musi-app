from flask import Flask, render_template, request, jsonify, send_from_directory
from werkzeug.utils import secure_filename
import os
import requests
from pathlib import Path
import json
import random

app = Flask(__name__)
app.config['UPLOAD_FOLDER'] = 'uploads'
app.config['MAX_CONTENT_LENGTH'] = 50 * 1024 * 1024  # 50MB max file size
app.config['ALLOWED_EXTENSIONS'] = {'mp3'}
app.config['PLAYLIST_FILE'] = 'playlist.json'
app.config['FAVORITES_FILE'] = 'favorites.json'

# Crear carpeta de uploads si no existe
Path(app.config['UPLOAD_FOLDER']).mkdir(exist_ok=True)

class Node:
    def __init__(self, data):
        self.data = data
        self.prev = None
        self.next = None

class DoublyLinkedList:
    def __init__(self):
        self.head = None
        self.tail = None
        self.size = 0
    
    def append(self, data):
        new_node = Node(data)
        if not self.head:
            self.head = self.tail = new_node
        else:
            new_node.prev = self.tail
            self.tail.next = new_node
            self.tail = new_node
        self.size += 1
    
    def remove(self, song_id):
        current = self.head
        while current:
            if current.data.get('id') == song_id:
                if current.prev:
                    current.prev.next = current.next
                else:
                    self.head = current.next
                
                if current.next:
                    current.next.prev = current.prev
                else:
                    self.tail = current.prev
                
                self.size -= 1
                return True
            current = current.next
        return False
    
    def move(self, song_id, new_position):
        # Encontrar y remover el nodo
        current = self.head
        while current:
            if current.data.get('id') == song_id:
                # Remover de posición actual
                if current.prev:
                    current.prev.next = current.next
                else:
                    self.head = current.next
                
                if current.next:
                    current.next.prev = current.prev
                else:
                    self.tail = current.prev
                
                # Insertar en nueva posición
                if new_position == 0:
                    current.next = self.head
                    current.prev = None
                    if self.head:
                        self.head.prev = current
                    self.head = current
                    if not self.tail:
                        self.tail = current
                else:
                    temp = self.head
                    for _ in range(new_position - 1):
                        if temp.next:
                            temp = temp.next
                    
                    current.next = temp.next
                    current.prev = temp
                    if temp.next:
                        temp.next.prev = current
                    else:
                        self.tail = current
                    temp.next = current
                
                return True
            current = current.next
        return False
    
    def to_list(self):
        result = []
        current = self.head
        while current:
            result.append(current.data)
            current = current.next
        return result
    
    def get_size(self):
        return self.size

# Instancia global de la playlist
playlist = DoublyLinkedList()
favorites = set()

def load_playlist():
    """Cargar playlist desde archivo JSON"""
    if os.path.exists(app.config['PLAYLIST_FILE']):
        try:
            with open(app.config['PLAYLIST_FILE'], 'r') as f:
                songs = json.load(f)
                for song in songs:
                    playlist.append(song)
        except Exception as e:
            print(f"Error loading playlist: {e}")

def save_playlist():
    """Guardar playlist a archivo JSON"""
    try:
        with open(app.config['PLAYLIST_FILE'], 'w') as f:
            json.dump(playlist.to_list(), f)
    except Exception as e:
        print(f"Error saving playlist: {e}")

def load_favorites():
    """Cargar favoritos desde archivo JSON"""
    global favorites
    if os.path.exists(app.config['FAVORITES_FILE']):
        try:
            with open(app.config['FAVORITES_FILE'], 'r') as f:
                favorites = set(json.load(f))
        except Exception as e:
            print(f"Error loading favorites: {e}")
            favorites = set()

def save_favorites():
    """Guardar favoritos a archivo JSON"""
    try:
        with open(app.config['FAVORITES_FILE'], 'w') as f:
            json.dump(list(favorites), f)
    except Exception as e:
        print(f"Error saving favorites: {e}")

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/upload', methods=['POST'])
def upload_file():
    if 'file' not in request.files:
        return jsonify({'error': 'No file provided'}), 400
    
    file = request.files['file']
    
    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400
    
    if file and allowed_file(file.filename):
        filename = secure_filename(file.filename)
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)
        
        song_data = {
            'id': filename,
            'title': filename.replace('.mp3', '').replace('_', ' '),
            'artist': 'Local File',
            'url': f'/uploads/{filename}',
            'type': 'local',
            'favorite': False
        }
        playlist.append(song_data)
        save_playlist()
        
        return jsonify({
            'success': True,
            'filename': filename,
            'url': f'/uploads/{filename}',
            'total_songs': playlist.get_size()
        })
    
    return jsonify({'error': 'Invalid file type. Only MP3 files are allowed'}), 400

@app.route('/api/songs', methods=['GET'])
def list_songs():
    songs = playlist.to_list()
    for song in songs:
        song['favorite'] = song['id'] in favorites
    return jsonify({
        'songs': songs,
        'total': playlist.get_size()
    })

@app.route('/api/songs/<song_id>', methods=['DELETE'])
def delete_song(song_id):
    if playlist.remove(song_id):
        # Eliminar archivo físico si es local
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], song_id)
        if os.path.exists(filepath):
            os.remove(filepath)
        save_playlist()
        return jsonify({
            'success': True,
            'total_songs': playlist.get_size()
        })
    return jsonify({'error': 'Song not found'}), 404

@app.route('/api/songs/reorder', methods=['POST'])
def reorder_songs():
    data = request.json
    song_id = data.get('song_id')
    new_position = data.get('new_position')
    
    if playlist.move(song_id, new_position):
        save_playlist()
        return jsonify({
            'success': True,
            'playlist': playlist.to_list()
        })
    return jsonify({'error': 'Failed to reorder'}), 400

@app.route('/api/songs/add', methods=['POST'])
def add_song():
    """Agregar una canción a la playlist (local o iTunes)"""
    data = request.json
    
    if not data:
        return jsonify({'error': 'No data provided'}), 400
    
    song_data = {
        'id': data.get('id'),
        'title': data.get('title', 'Unknown'),
        'artist': data.get('artist', 'Unknown Artist'),
        'album': data.get('album', ''),
        'artwork': data.get('artwork', ''),
        'previewUrl': data.get('previewUrl', ''),
        'url': data.get('url', ''),
        'type': data.get('type', 'itunes'),
        'favorite': data.get('id') in favorites
    }
    
    playlist.append(song_data)
    save_playlist()
    
    return jsonify({
        'success': True,
        'song': song_data,
        'total_songs': playlist.get_size()
    })

@app.route('/api/songs/<song_id>/favorite', methods=['POST'])
def toggle_favorite(song_id):
    """Marcar/desmarcar una canción como favorita"""
    if song_id in favorites:
        favorites.remove(song_id)
        is_favorite = False
    else:
        favorites.add(song_id)
        is_favorite = True
    
    save_favorites()
    
    # Actualizar en la playlist también
    current = playlist.head
    while current:
        if current.data.get('id') == song_id:
            current.data['favorite'] = is_favorite
            save_playlist()
            break
        current = current.next
    
    return jsonify({
        'success': True,
        'favorite': is_favorite
    })

@app.route('/api/favorites', methods=['GET'])
def get_favorites():
    """Obtener lista de canciones favoritas"""
    favorite_songs = []
    current = playlist.head
    while current:
        if current.data.get('id') in favorites:
            favorite_songs.append(current.data)
        current = current.next
    
    return jsonify({
        'favorites': favorite_songs,
        'total': len(favorite_songs)
    })

@app.route('/api/itunes/search', methods=['GET'])
def search_itunes():
    """Buscar canciones en iTunes API"""
    query = request.args.get('q', '')
    
    if not query:
        return jsonify([])
    
    try:
        # Llamar a la API de iTunes
        url = f'https://itunes.apple.com/search?term={query}&media=music&entity=song&limit=20'
        response = requests.get(url, timeout=10)
        data = response.json()
        
        # Formatear resultados
        songs = []
        for item in data.get('results', []):
            song = {
                'id': str(item.get('trackId')),
                'title': item.get('trackName', 'Unknown'),
                'artist': item.get('artistName', 'Unknown Artist'),
                'album': item.get('collectionName', ''),
                'artwork': item.get('artworkUrl100', '').replace('100x100', '600x600'),
                'previewUrl': item.get('previewUrl', ''),
                'type': 'itunes'
            }
            songs.append(song)
        
        return jsonify(songs)
    
    except Exception as e:
        print(f"Error searching iTunes: {e}")
        return jsonify([]), 500

@app.route('/uploads/<filename>')
def uploaded_file(filename):
    return send_from_directory(app.config['UPLOAD_FOLDER'], filename)

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in app.config['ALLOWED_EXTENSIONS']

if __name__ == '__main__':
    print("🎵 Music Player Server Starting...")
    print("📂 Upload folder:", os.path.abspath(app.config['UPLOAD_FOLDER']))
    print("🌐 Server running at: http://localhost:5000")
    load_playlist()  # Cargar playlist al iniciar
    load_favorites()
    app.run(debug=True, host='0.0.0.0', port=5000)
