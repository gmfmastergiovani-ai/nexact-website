import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";

type DeveloperSearchProps = {
  defaultValue?: string;
  placeholder?: string;
};

export function DeveloperSearch({
  defaultValue,
  placeholder = "Pesquisar APIs, guias, autenticação, licenças...",
}: DeveloperSearchProps) {
  return (
    <Card className="p-4">
      <form className="grid gap-3 md:grid-cols-[1fr_auto]">
        <Input
          aria-label="Pesquisar no Portal do Desenvolvedor"
          defaultValue={defaultValue}
          name="q"
          placeholder={placeholder}
        />
        <Button type="submit" variant="secondary">
          Pesquisar
        </Button>
      </form>
    </Card>
  );
}
