'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useYear } from '@/contexts/YearContext';
import { useCompany } from '@/contexts/CompanyContext';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { LogOut, User, Building2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface NavbarProps {
  showYearSelector?: boolean;
  showCompanySelector?: boolean;
}

export function Navbar({ showYearSelector = false, showCompanySelector = false }: NavbarProps) {
  const { user, signOut } = useAuth();
  const { years, currentYear, showAllYears, setCurrentYear, setShowAllYears } = useYear();
  const { companies, currentCompany, setCurrentCompany } = useCompany();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut();
    router.push('/auth/login');
  };

  const getInitials = (email: string | null) => {
    if (!email) return 'U';
    return email.charAt(0).toUpperCase();
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-leafy-green/20 bg-white/90 backdrop-blur-md animate-fade-in-down shadow-sm">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <h1 className="text-xl font-bricolage font-extrabold text-primary hover:scale-105 transition-transform duration-200 cursor-pointer">
            PickMeUp by AE9XS
          </h1>
          
          {/* Company Selector */}
          {showCompanySelector && companies.length > 0 && (
            <div className="hidden sm:block animate-fade-in">
              <Select
                value={currentCompany?.id || ''}
                onValueChange={(value) => {
                  const company = companies.find(c => c.id === value);
                  if (company) setCurrentCompany(company);
                }}
              >
                <SelectTrigger className="w-[180px] border-0 bg-transparent font-jetbrains hover:bg-white/10 transition-all duration-200">
                  <Building2 className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Select company" />
                </SelectTrigger>
                <SelectContent>
                  {companies.map((company) => (
                    <SelectItem key={company.id} value={company.id}>
                      {company.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          
          {/* Year Selector */}
          {showYearSelector && (years.length > 0 || showAllYears) && (
            <div className="hidden sm:block animate-fade-in">
              <Select
                value={showAllYears ? 'all' : (currentYear?.id || '')}
                onValueChange={(value) => {
                  if (value === 'all') {
                    setShowAllYears(true);
                  } else {
                    const year = years.find(y => y.id === value);
                    if (year) setCurrentYear(year);
                  }
                }}
              >
                <SelectTrigger className="w-[160px] border-0 bg-transparent font-jetbrains hover:bg-white/10 transition-all duration-200">
                  <SelectValue placeholder="Select year" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Years</SelectItem>
                  {years.map((year) => (
                    <SelectItem key={year.id} value={year.id}>
                      {year.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        <div className="flex items-center space-x-4">
          {!showYearSelector && (currentYear || showAllYears) && (
            <span className="hidden sm:inline-block text-sm font-jetbrains text-muted-foreground animate-fade-in">
              {showAllYears ? 'All Years' : currentYear?.name}
            </span>
          )}
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-10 w-10 rounded-full hover:scale-110 transition-transform duration-200">
                <Avatar className="h-10 w-10">
                  <AvatarFallback className="bg-leafy-green text-lemonade">
                    {getInitials(user?.email || null)}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 animate-fade-in">
              <DropdownMenuLabel>
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium">{user?.email}</p>
                  <p className="text-xs text-muted-foreground">{user?.role}</p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer hover:bg-destructive/10 transition-colors duration-200">
                <LogOut className="mr-2 h-4 w-4" />
                <span>Sign out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </nav>
  );
}
