'use client';

import { useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Settings, Palette, Save, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';

export default function SettingsPage() {
  const [theme, setTheme] = useState({
    primaryColor: '#004545',
    backgroundColor: '#fdf9d4',
    accentColor: '#ff6a29',
    useCustomColors: false,
  });

  const colors = [
    { name: 'Leafy Green', value: '#004545', label: 'Primary Color' },
    { name: 'Lemonade', value: '#fdf9d4', label: 'Background Color' },
    { name: 'Orange Squash', value: '#ff6a29', label: 'Accent Color' },
    { name: 'Frutti Blue', value: '#3edbd7', label: 'Alternative 1' },
    { name: 'Strawberry', value: '#f752d8', label: 'Alternative 2' },
    { name: 'Lemon Lime', value: '#b7e797', label: 'Alternative 3' },
  ];

  const handleSave = () => {
    localStorage.setItem('appTheme', JSON.stringify(theme));
    toast.success('Theme settings saved successfully!');
  };

  const handleReset = () => {
    const defaultTheme = {
      primaryColor: '#004545',
      backgroundColor: '#fdf9d4',
      accentColor: '#ff6a29',
      useCustomColors: false,
    };
    setTheme(defaultTheme);
    localStorage.setItem('appTheme', JSON.stringify(defaultTheme));
    toast.success('Theme reset to default');
  };

  return (
    <div className="min-h-screen bg-lemonade">
      <Navbar showYearSelector showCompanySelector />
      <Sidebar isAdmin />
      
      <main className="pt-20 lg:pl-64 transition-all duration-300">
        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8 animate-fade-in-up">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-leafy-green/10 rounded-lg">
                <Settings className="w-6 h-6 text-leafy-green" />
              </div>
              <h1 className="text-3xl sm:text-4xl font-bricolage font-bold text-leafy-green">
                Settings
              </h1>
            </div>
            <p className="text-muted-foreground ml-14">
              Manage your application preferences and theme customization
            </p>
          </div>

          {/* Theme Settings Card */}
          <div className="grid gap-6 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            <Card className="border-leafy-green/20 shadow-lg hover:shadow-xl transition-all duration-300">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-orange-squash/10 rounded-lg">
                    <Palette className="w-5 h-5 text-orange-squash" />
                  </div>
                  <div>
                    <CardTitle className="text-leafy-green">Theme Customization</CardTitle>
                    <CardDescription>Configure the color scheme of your application</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Color Palette Preview */}
                <div>
                  <Label className="text-sm font-semibold text-leafy-green mb-3 block">
                    Brand Color Palette
                  </Label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {colors.map((color) => (
                      <div
                        key={color.value}
                        className="group relative overflow-hidden rounded-xl border-2 border-leafy-green/10 hover:border-leafy-green/30 transition-all duration-300 cursor-pointer"
                      >
                        <div
                          className="h-24 w-full transition-transform duration-300 group-hover:scale-105"
                          style={{ backgroundColor: color.value }}
                        />
                        <div className="p-3 bg-white">
                          <p className="text-xs font-semibold text-leafy-green">{color.name}</p>
                          <p className="text-xs text-muted-foreground font-mono">{color.value}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator className="bg-leafy-green/10" />

                {/* Custom Colors Toggle */}
                <div className="flex items-center justify-between p-4 rounded-lg bg-lemonade/50 border border-leafy-green/10">
                  <div>
                    <Label htmlFor="custom-colors" className="text-sm font-semibold text-leafy-green">
                      Enable Custom Colors
                    </Label>
                    <p className="text-xs text-muted-foreground mt-1">
                      Allow customization of theme colors
                    </p>
                  </div>
                  <Switch
                    id="custom-colors"
                    checked={theme.useCustomColors}
                    onCheckedChange={(checked) =>
                      setTheme({ ...theme, useCustomColors: checked })
                    }
                  />
                </div>

                {/* Color Selectors (shown when custom colors enabled) */}
                {theme.useCustomColors && (
                  <div className="space-y-4 animate-fade-in-up">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <Label htmlFor="primary" className="text-sm font-semibold text-leafy-green">
                          Primary Color
                        </Label>
                        <div className="flex gap-2 mt-2">
                          <input
                            id="primary"
                            type="color"
                            value={theme.primaryColor}
                            onChange={(e) =>
                              setTheme({ ...theme, primaryColor: e.target.value })
                            }
                            className="h-10 w-full rounded-lg border-2 border-leafy-green/20 cursor-pointer"
                          />
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="background" className="text-sm font-semibold text-leafy-green">
                          Background Color
                        </Label>
                        <div className="flex gap-2 mt-2">
                          <input
                            id="background"
                            type="color"
                            value={theme.backgroundColor}
                            onChange={(e) =>
                              setTheme({ ...theme, backgroundColor: e.target.value })
                            }
                            className="h-10 w-full rounded-lg border-2 border-leafy-green/20 cursor-pointer"
                          />
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="accent" className="text-sm font-semibold text-leafy-green">
                          Accent Color
                        </Label>
                        <div className="flex gap-2 mt-2">
                          <input
                            id="accent"
                            type="color"
                            value={theme.accentColor}
                            onChange={(e) =>
                              setTheme({ ...theme, accentColor: e.target.value })
                            }
                            className="h-10 w-full rounded-lg border-2 border-leafy-green/20 cursor-pointer"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <Separator className="bg-leafy-green/10" />

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <Button
                    onClick={handleSave}
                    className="flex-1 bg-leafy-green hover:bg-leafy-green/90 text-white shadow-lg hover:shadow-xl transition-all duration-300"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    Save Changes
                  </Button>
                  <Button
                    onClick={handleReset}
                    variant="outline"
                    className="flex-1 border-leafy-green/20 hover:bg-leafy-green/5 text-leafy-green"
                  >
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Reset to Default
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Additional Settings Card */}
            <Card className="border-leafy-green/20 shadow-lg hover:shadow-xl transition-all duration-300">
              <CardHeader>
                <CardTitle className="text-leafy-green">Application Settings</CardTitle>
                <CardDescription>General application preferences</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-lg bg-lemonade/50 border border-leafy-green/10">
                  <div>
                    <Label className="text-sm font-semibold text-leafy-green">
                      Email Notifications
                    </Label>
                    <p className="text-xs text-muted-foreground mt-1">
                      Receive updates via email
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>

                <div className="flex items-center justify-between p-4 rounded-lg bg-lemonade/50 border border-leafy-green/10">
                  <div>
                    <Label className="text-sm font-semibold text-leafy-green">
                      Desktop Notifications
                    </Label>
                    <p className="text-xs text-muted-foreground mt-1">
                      Show browser notifications
                    </p>
                  </div>
                  <Switch />
                </div>

                <div className="flex items-center justify-between p-4 rounded-lg bg-lemonade/50 border border-leafy-green/10">
                  <div>
                    <Label className="text-sm font-semibold text-leafy-green">
                      Auto-save Forms
                    </Label>
                    <p className="text-xs text-muted-foreground mt-1">
                      Automatically save form progress
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
