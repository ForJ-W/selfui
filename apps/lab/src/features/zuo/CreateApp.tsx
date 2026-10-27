import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, Box, Check } from "lucide-react";
import {
  Badge,
  Button,
  Dialog,
  Field,
  Input,
  KeyValue,
  Select,
} from "@selfui/core";
import { useDemo, useDemoList } from "../../data/context";
import type { AppDraft } from "../../data/types";
export const appDraftSchema = z.object({
  name: z.string().trim().min(1, "请输入应用名称").max(64, "最多 64 个字符"),
  siteId: z.string().min(1, "请选择站点"),
  environment: z.enum(["DEV", "TEST", "PROD"]),
  image: z.string().trim().min(1, "请填写应用来源"),
  artifactSha256: z.string(),
  port: z
    .number()
    .int()
    .min(1, "端口至少为 1")
    .max(65535, "端口不能大于 65535"),
  cpu: z.number().min(100),
  memory: z.number().min(64),
});
export function CreateApp({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (value: boolean) => void;
  onCreated: (id: string) => void;
}) {
  const sites = useDemoList("sites"),
    { repository } = useDemo(),
    [step, setStep] = useState(0);
  const form = useForm<AppDraft>({
    resolver: zodResolver(appDraftSchema),
    defaultValues: {
      name: "",
      siteId: "site-hk",
      environment: "DEV",
      image: "",
      artifactSha256: "",
      port: 8080,
      cpu: 500,
      memory: 512,
    },
  });
  const values = form.watch(),
    errors = form.formState.errors,
    busy = form.formState.isSubmitting;
  const site = sites.data?.find((x) => x.id === values.siteId),
    host = site?.runtime === "HOST";
  useEffect(() => {
    if (open) {
      setStep(0);
      form.reset();
    }
  }, [open, form]);
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="创建应用"
      busy={busy}
      className="wide-form-dialog"
      footer={
        <>
          <Button
            disabled={busy}
            onClick={() => (step ? setStep(0) : onOpenChange(false))}
          >
            {step ? (
              <>
                <ArrowLeft />
                上一步
              </>
            ) : (
              "取消"
            )}
          </Button>
          <Button
            type="submit"
            form="create-app-form"
            variant="primary"
            busy={busy}
          >
            {step ? (
              "确认并模拟部署"
            ) : (
              <>
                下一步
                <ArrowRight />
              </>
            )}
          </Button>
        </>
      }
    >
      <div className="form-steps" aria-label="创建进度">
        <span className={step === 0 ? "current" : "complete"}>
          {step ? <Check /> : <span>1</span>}配置应用
        </span>
        <i />
        <span className={step === 1 ? "current" : ""}>
          <span>2</span>确认部署
        </span>
      </div>
      <form
        id="create-app-form"
        noValidate
        className="form-stack"
        onSubmit={form.handleSubmit(async (data) => {
          form.clearErrors("root");
          if (
            host &&
            (!/^https:\/\//.test(data.image) ||
              !/^[a-fA-F0-9]{64}$/.test(data.artifactSha256))
          ) {
            form.setError("artifactSha256", {
              message: "HOST 需 HTTPS Linux ELF 地址和 64 位 SHA-256",
            });
            return;
          }
          if (!step) {
            setStep(1);
            return;
          }
          try {
            const id = await repository.createApp(data);
            await repository.deploy(id);
            onCreated(id);
            onOpenChange(false);
          } catch (e) {
            form.setError("root", { message: (e as Error).message });
          }
        })}
      >
        {step === 0 ? (
          <>
            <div className="form-two">
              <Field
                htmlFor="app-name"
                label="应用名称"
                error={errors.name?.message}
              >
                <Input
                  id="app-name"
                  placeholder="例如：文档服务"
                  {...form.register("name")}
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? "app-name-error" : undefined}
                />
              </Field>
              <Field htmlFor="app-env" label="环境">
                <Controller
                  control={form.control}
                  name="environment"
                  render={({ field }) => (
                    <Select
                      id="app-env"
                      name={field.name}
                      ref={field.ref}
                      onBlur={field.onBlur}
                      value={field.value}
                      onValueChange={(value) => field.onChange(value)}
                    >
                      <option value="DEV">开发</option>
                      <option value="TEST">测试</option>
                      <option value="PROD">生产</option>
                    </Select>
                  )}
                />
              </Field>
            </div>
            <Field
              htmlFor="app-site"
              label="运行站点"
              error={errors.siteId?.message}
            >
              <Controller
                control={form.control}
                name="siteId"
                render={({ field }) => (
                  <Select
                    id="app-site"
                    name={field.name}
                    ref={field.ref}
                    onBlur={field.onBlur}
                    value={field.value}
                    onValueChange={(value) => field.onChange(value)}
                  >
                    {sites.data?.map((s) => (
                      <option
                        key={s.id}
                        value={s.id}
                        disabled={
                          !(
                            s.status === "ALLOCATABLE" ||
                            (s.status === "ISOLATION_LIMITED" && s.trusted)
                          )
                        }
                      >
                        {s.name} · {s.runtime || "待接入"}
                        {s.status === "DRAINING" ? " · 排水中" : ""}
                      </option>
                    ))}
                  </Select>
                )}
              />
            </Field>
            {host && (
              <p className="compact-warning">
                主机执行仅限可信专属站点，不提供容器级隔离。
              </p>
            )}
            <Field
              htmlFor="app-image"
              label={host ? "Linux ELF 下载地址" : "容器镜像"}
              error={errors.image?.message}
            >
              <Input
                id="app-image"
                placeholder={
                  host ? "https://…/app-linux-amd64" : "nginx:stable-alpine"
                }
                {...form.register("image")}
                aria-invalid={!!errors.image}
                aria-describedby={errors.image ? "app-image-error" : undefined}
              />
            </Field>
            {host && (
              <Field
                htmlFor="app-sha"
                label="SHA-256"
                error={errors.artifactSha256?.message}
              >
                <Input
                  id="app-sha"
                  {...form.register("artifactSha256")}
                  aria-describedby={
                    errors.artifactSha256 ? "app-sha-error" : undefined
                  }
                />
              </Field>
            )}
            <div className="form-three">
              <Field
                htmlFor="app-port"
                label="服务端口"
                error={errors.port?.message}
              >
                <Input
                  id="app-port"
                  type="number"
                  min={1}
                  max={65535}
                  {...form.register("port", { valueAsNumber: true })}
                  aria-describedby={errors.port ? "app-port-error" : undefined}
                />
              </Field>
              <Field htmlFor="app-cpu" label="CPU">
                <Controller
                  control={form.control}
                  name="cpu"
                  render={({ field }) => (
                    <Select
                      id="app-cpu"
                      name={field.name}
                      ref={field.ref}
                      onBlur={field.onBlur}
                      value={field.value}
                      onValueChange={(value) => field.onChange(Number(value))}
                    >
                      <option value={500}>0.5 核</option>
                      <option value={1000}>1 核</option>
                      <option value={2000}>2 核</option>
                    </Select>
                  )}
                />
              </Field>
              <Field htmlFor="app-memory" label="内存">
                <Controller
                  control={form.control}
                  name="memory"
                  render={({ field }) => (
                    <Select
                      id="app-memory"
                      name={field.name}
                      ref={field.ref}
                      onBlur={field.onBlur}
                      value={field.value}
                      onValueChange={(value) => field.onChange(Number(value))}
                    >
                      <option value={256}>256 MiB</option>
                      <option value={512}>512 MiB</option>
                      <option value={1024}>1 GiB</option>
                      <option value={2048}>2 GiB</option>
                    </Select>
                  )}
                />
              </Field>
            </div>
          </>
        ) : (
          <>
            <div className="review-app">
              <span className="resource-icon icon-accent large">
                <Box />
              </span>
              <strong>{values.name}</strong>
              <Badge>{values.environment}</Badge>
            </div>
            <KeyValue
              items={[
                { label: "运行站点", value: site?.name },
                {
                  label: host ? "制品" : "镜像",
                  value: <code>{values.image}</code>,
                },
                { label: "端口", value: values.port },
                {
                  label: "资源配额",
                  value: `${values.cpu} mCPU / ${values.memory} MiB`,
                },
                { label: "访问策略", value: "平台 SSO" },
              ]}
            />
            <p className="small-muted">仅预览部署流程，不创建真实应用。</p>
          </>
        )}
        {errors.root && (
          <p className="ui-field-error" role="alert">
            {errors.root.message}
          </p>
        )}
      </form>
    </Dialog>
  );
}
