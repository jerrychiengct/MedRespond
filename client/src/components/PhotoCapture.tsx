import { useState } from 'react';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Camera as CameraIcon, X, Plus, FileImage } from 'lucide-react';

export interface PhotoDocument {
  id: string;
  imageData: string;
  description: string;
  category: 'injury' | 'condition' | 'scene' | 'treatment';
  timestamp: string;
}

interface PhotoCaptureProps {
  onPhotosUpdate: (photos: PhotoDocument[]) => void;
  initialPhotos?: PhotoDocument[];
}

const photoCategories = [
  { value: 'injury', label: 'Injury Documentation', color: 'bg-red-100 text-red-800' },
  { value: 'condition', label: 'Medical Condition', color: 'bg-blue-100 text-blue-800' },
  { value: 'scene', label: 'Scene Documentation', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'treatment', label: 'Treatment Applied', color: 'bg-green-100 text-green-800' },
];

export default function PhotoCapture({ onPhotosUpdate, initialPhotos = [] }: PhotoCaptureProps) {
  const [photos, setPhotos] = useState<PhotoDocument[]>(initialPhotos);
  const [isCapturing, setIsCapturing] = useState(false);
  const { toast } = useToast();

  const capturePhoto = async () => {
    try {
      setIsCapturing(true);
      
      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Camera,
      });

      if (image.dataUrl) {
        const newPhoto: PhotoDocument = {
          id: `photo_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          imageData: image.dataUrl,
          description: '',
          category: 'injury',
          timestamp: new Date().toISOString(),
        };

        const updatedPhotos = [...photos, newPhoto];
        setPhotos(updatedPhotos);
        onPhotosUpdate(updatedPhotos);

        toast({
          title: "Photo Captured",
          description: "Medical photo has been captured successfully.",
        });
      }
    } catch (error) {
      console.error('Error capturing photo:', error);
      toast({
        title: "Camera Error",
        description: "Unable to access camera. Please check permissions.",
        variant: "destructive",
      });
    } finally {
      setIsCapturing(false);
    }
  };

  const selectFromGallery = async () => {
    try {
      setIsCapturing(true);
      
      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Photos,
      });

      if (image.dataUrl) {
        const newPhoto: PhotoDocument = {
          id: `photo_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          imageData: image.dataUrl,
          description: '',
          category: 'injury',
          timestamp: new Date().toISOString(),
        };

        const updatedPhotos = [...photos, newPhoto];
        setPhotos(updatedPhotos);
        onPhotosUpdate(updatedPhotos);

        toast({
          title: "Photo Added",
          description: "Photo has been added from gallery.",
        });
      }
    } catch (error) {
      console.error('Error selecting photo:', error);
      toast({
        title: "Gallery Error",
        description: "Unable to access photo gallery.",
        variant: "destructive",
      });
    } finally {
      setIsCapturing(false);
    }
  };

  const updatePhoto = (photoId: string, updates: Partial<PhotoDocument>) => {
    const updatedPhotos = photos.map(photo => 
      photo.id === photoId ? { ...photo, ...updates } : photo
    );
    setPhotos(updatedPhotos);
    onPhotosUpdate(updatedPhotos);
  };

  const removePhoto = (photoId: string) => {
    const updatedPhotos = photos.filter(photo => photo.id !== photoId);
    setPhotos(updatedPhotos);
    onPhotosUpdate(updatedPhotos);
    
    toast({
      title: "Photo Removed",
      description: "Medical photo has been removed.",
    });
  };

  return (
    <div className="space-y-4">
      {/* Capture Buttons */}
      <div className="flex flex-col sm:flex-row gap-2">
        <Button
          type="button"
          onClick={capturePhoto}
          disabled={isCapturing}
          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
          data-testid="button-capture-photo"
        >
          <CameraIcon className="h-4 w-4 mr-2" />
          {isCapturing ? 'Opening Camera...' : 'Take Photo'}
        </Button>
        <Button
          type="button"
          onClick={selectFromGallery}
          disabled={isCapturing}
          variant="outline"
          className="flex-1"
          data-testid="button-select-photo"
        >
          <FileImage className="h-4 w-4 mr-2" />
          {isCapturing ? 'Opening Gallery...' : 'Select from Gallery'}
        </Button>
      </div>

      {/* Photo Documentation List */}
      {photos.length > 0 && (
        <div className="space-y-4">
          <h3 className="font-medium text-gray-900">Photo Documentation ({photos.length})</h3>
          {photos.map((photo) => (
            <Card key={photo.id} className="overflow-hidden">
              <CardContent className="p-4">
                <div className="flex flex-col sm:flex-row gap-4">
                  {/* Photo Preview */}
                  <div className="flex-shrink-0">
                    <img
                      src={photo.imageData}
                      alt="Medical documentation"
                      className="w-32 h-32 object-cover rounded-lg border"
                      data-testid={`photo-preview-${photo.id}`}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => removePhoto(photo.id)}
                      className="mt-2 w-full text-red-600 hover:text-red-700"
                      data-testid={`button-remove-photo-${photo.id}`}
                    >
                      <X className="h-3 w-3 mr-1" />
                      Remove
                    </Button>
                  </div>

                  {/* Photo Details */}
                  <div className="flex-1 space-y-3">
                    {/* Category Selection */}
                    <div>
                      <Label className="text-sm font-medium">Category</Label>
                      <div className="grid grid-cols-2 gap-2 mt-2">
                        {photoCategories.map((category) => (
                          <button
                            key={category.value}
                            type="button"
                            onClick={() => updatePhoto(photo.id, { category: category.value as PhotoDocument['category'] })}
                            className={`p-2 rounded-lg text-xs font-medium text-center transition-all ${
                              photo.category === category.value
                                ? category.color
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                            data-testid={`button-category-${category.value}-${photo.id}`}
                          >
                            {category.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Description */}
                    <div>
                      <Label className="text-sm font-medium">Description</Label>
                      <Textarea
                        value={photo.description}
                        onChange={(e) => updatePhoto(photo.id, { description: e.target.value })}
                        placeholder="Describe the injury, condition, or treatment shown..."
                        className="mt-1 text-sm"
                        rows={3}
                        data-testid={`textarea-description-${photo.id}`}
                      />
                    </div>

                    {/* Timestamp */}
                    <div className="text-xs text-gray-500">
                      Captured: {new Date(photo.timestamp).toLocaleString('en-MY')}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Empty State */}
      {photos.length === 0 && (
        <Card className="border-dashed border-gray-300">
          <CardContent className="p-8 text-center text-gray-500">
            <CameraIcon className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <p className="mb-2 font-medium">No photos captured yet</p>
            <p className="text-sm">
              Document injuries, conditions, or treatment by capturing photos
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}